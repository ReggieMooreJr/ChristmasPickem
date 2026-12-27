import sys
from pathlib import Path
from datetime import datetime,timezone,timedelta
import pytest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"backend"))
from pickem_review import ReviewStore,ReviewError,RECENT,NOT_FOUND
def test_review_lifecycle(tmp_path):
    store=ReviewStore(tmp_path)
    entry={"Entry_ID":"one","Participant":"<Test>","Family":"Demo",**{"Game_"+str(i):"A" for i in range(1,6)}}
    games=[{"Away":"A","Home":"B"} for _ in range(5)]
    now=datetime.now(timezone.utc)
    with pytest.raises(ReviewError,match=NOT_FOUND): store.read("one")
    store.generate("one",[entry],games,lambda _: "<summary>",now)
    assert "&lt;summary&gt;" in store.read("one")
    with pytest.raises(ReviewError,match=RECENT): store.generate("one",[entry],games,lambda _: "new",now+timedelta(seconds=299))
    store.generate("one",[entry],games,lambda _: "new",now+timedelta(seconds=300))
    assert "new" in store.read("one")
