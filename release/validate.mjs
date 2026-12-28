export function validateUrl(raw) {
 if(typeof raw !== 'string' || !raw.trim()) throw Error('Missing Apps Script URL');
 const u=raw.trim();
 if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u)) throw Error('Invalid Apps Script /exec URL');
 return u;
}
export function validateResponse(data) {
 if(!data || !Array.isArray(data.entries) || !data.entries.every(e=>e && e.id && e.name && e.family)) throw Error('Invalid response schema');
 return data;
}
export async function verify(raw,fetcher=fetch) {
 const url=validateUrl(raw);
 const response=await fetcher(url,{signal:AbortSignal.timeout(15000)});
 if(!response.ok) throw Error('Endpoint returned HTTP '+response.status);
 return validateResponse(await response.json());
}
