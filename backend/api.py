import os,hmac
from flask import Flask,request,jsonify,Response
from flask_cors import CORS
from pickem_review import ReviewStore,sheet_data,ai_writer,ReviewError
app=Flask(__name__)
CORS(app,origins=os.getenv("ALLOWED_ORIGINS","").split(","))
store=ReviewStore(os.getenv("REPORT_DIR","/var/data/reviews"))
@app.before_request
def auth():
    if request.path=="/health" or request.method=="OPTIONS": return
    secret=os.getenv("REVIEW_ACCESS_TOKEN","")
    if not secret or not hmac.compare_digest(request.headers.get("Authorization",""),"Bearer "+secret):
        return jsonify(error="Unauthorized"),401
@app.get("/health")
def health(): return jsonify(status="ok")
@app.errorhandler(ReviewError)
def review_error(e): return jsonify(error=str(e)),e.status
@app.get("/api/pickem/reviews")
def entries():
    rows,_=sheet_data()
    return jsonify([{"id":r["Entry_ID"],"name":r["Participant"]} for r in rows if r.get("Entry_ID") and r.get("Participant")])
@app.get("/api/pickem/reviews/<entry_id>/html")
def view(entry_id):
    return Response(store.read(entry_id),mimetype="text/html",headers={"Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'","Cache-Control":"no-store"})
@app.post("/api/pickem/reviews/<entry_id>/run")
def run(entry_id):
    rows,games=sheet_data()
    return jsonify(store.generate(entry_id,rows,games,ai_writer))
