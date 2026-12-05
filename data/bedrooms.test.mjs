import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { houses } from "./bedrooms.js";
import { blockInner, detailHtml } from "../tools/render-bedrooms.mjs";

function extract(html, kind, houseId) {
  const name = kind === "board" ? "bedrooms-board" : "bedrooms-detail";
  const re = new RegExp(`<!-- ${name}:start ${houseId} -->\\n([\\s\\S]*?)\\n\\s*<!-- ${name}:end ${houseId} -->`);
  const match = html.match(re);
  assert.ok(match, `markers missing: ${houseId} ${kind}`);
  return match[1];
}

test("Red Barn Ranch rooms follow the main-house floor plan", () => {
  const rooms = houses["red-barn-ranch"].rooms;
  assert.equal(rooms.length, 6);
  assert.equal(rooms[0].beds, "King bed");
  assert.match(rooms[0].bath, /En suite bath/);
  assert.match(rooms[0].bath, /soaking tub/);
  assert.match(rooms[0].bath, /walk-in shower/);
  assert.deepEqual(rooms[0].also, ["Walk-in closet"]);
  assert.equal(rooms[0].image.src, "/images/rbr-primary-bedroom.jpg");
  assert.equal(rooms[1].beds, "Queen bed");
  assert.equal(rooms[2].beds, "Queen bed");
  assert.equal(rooms[3].beds, "Queen bed");
  assert.equal(rooms[4].beds, "Queen bed and a queen sofa bed");
  assert.equal(rooms[4].bath, "Jack and Jill bath");
  assert.equal(rooms[5].beds, "Two full beds and a single sofa bed");
  for (const room of rooms.slice(1)) assert.equal(room.image, null);
  assert.match(houses["red-barn-ranch"].hallBaths.note, /half bath/i);
  assert.match(houses["red-barn-ranch"].hallBaths.note, /full bathroom/);
  assert.equal(houses["red-barn-ranch"].floorPlan.width, 2800);
});

test("Mountain Retreat rooms stay blank until a floor plan arrives", () => {
  const data = houses["mountain-retreat"];
  assert.equal(data.rooms.length, 4);
  assert.equal(data.floorPlan, null);
  assert.equal(data.hallBaths, null);
  for (const room of data.rooms) {
    assert.equal(room.beds, "");
    assert.equal(room.bath, "");
    assert.equal(room.name, "");
    assert.equal(room.image, null);
  }
  const html = detailHtml("mountain-retreat");
  assert.match(html, /Floor plan/);
  assert.match(html, /Bedroom 1/);
  assert.match(html, /Bedroom 4/);
  assert.doesNotMatch(html, /king|queen|bunk|sofa|twin|full bed|en suite|ensuite|jack and jill|library|coming soon|placeholder|todo|schematic/i);
});

test("generated page blocks match the data file", () => {
  const rbr = fs.readFileSync("red-barn-ranch.html", "utf8");
  const mr = fs.readFileSync("mountain-retreat.html", "utf8");
  assert.equal(extract(rbr, "board", "red-barn-ranch"), blockInner("board", "red-barn-ranch"));
  assert.equal(extract(rbr, "detail", "red-barn-ranch"), blockInner("detail", "red-barn-ranch"));
  assert.equal(extract(mr, "detail", "mountain-retreat"), blockInner("detail", "mountain-retreat"));
});

test("property pages still carry booking and analytics", () => {
  for (const file of ["red-barn-ranch.html", "mountain-retreat.html"]) {
    const html = fs.readFileSync(file, "utf8");
    assert.match(html, /G-MFZXQL6BJ2/);
    assert.match(html, /renderBookNowBox\.js/);
    assert.match(html, /id="book"/);
    assert.match(html, /id="lodgify-book-now-box"/);
  }
  const rbr = fs.readFileSync("red-barn-ranch.html", "utf8");
  const mr = fs.readFileSync("mountain-retreat.html", "utf8");
  assert.match(rbr, /data-rental-id="813711"/);
  assert.match(mr, /data-rental-id="813713"/);
  const rbrDetail = extract(rbr, "detail", "red-barn-ranch");
  assert.doesNotMatch(rbrDetail, /Library|White Room|Pink Peacock|Floral Peacock|Adventure Room|rollaway|tiny home|loft|coming soon|placeholder|TODO/);
});
