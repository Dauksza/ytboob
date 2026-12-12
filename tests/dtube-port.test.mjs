import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const code=readFileSync(new URL("../public/dtube-port/port.js",import.meta.url),"utf8");
const {normalizeRows,catalogUrl}=await import("data:text/javascript;base64,"+Buffer.from(code).toString("base64"));
test("DTube adapter validates catalog IDs and retains title/category",()=>{assert.deepEqual(normalizeRows([{id:"abcdefghijk",title:"Example",category:"Film"},{id:"../../bad",title:"Bad",category:"Film"},{id:"abcdefghijk",title:123,category:"Film"}]),[{id:"abcdefghijk",title:"Example",category:"Film"}]);assert.deepEqual(normalizeRows(null),[])});
test("DTube adapter uses same-origin catalog endpoint and encodes filters",()=>{const u=new URL(catalogUrl({q:"a&b",category:"Film",page:2,sort:"recent"}),"https://example.test");assert.equal(u.pathname,"/directory");assert.equal(u.searchParams.get("format"),"json");assert.equal(u.searchParams.get("q"),"a&b");assert.equal(u.searchParams.get("page"),"2");assert.equal(u.searchParams.get("sort"),"recent")});
test("DTube preview retains upstream classes, age gate, noindex and license",()=>{const html=readFileSync(new URL("../public/dtube-port/index.html",import.meta.url),"utf8");assert.match(html,/id="age-notice"/);assert.match(html,/data-age-gated/);assert.match(html,/noindex,nofollow/);assert.match(html,/id="sidebar"/);assert.match(html,/upstream-home.css/);assert.match(html,/LICENSE.txt/)});
