// Tests that text from the database can't run as code on the page.
// Run with:  node --test
//
// Loads the real data.js with a pretend database that returns harmful
// text, and checks that it comes out as harmless display text.
// No network and no packages needed.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ATTACK = `<img src=x onerror="alert('hacked')">`;
const SAFE = "&lt;img src=x onerror=&quot;alert(&#39;hacked&#39;)&quot;&gt;";

// A pretend database: every table returns rows full of harmful text
function fakeFetch(url) {
  const tables = {
    season_players: [{ name: ATTACK, team: ATTACK, gp: 6, pts: 151, threes: 16, ftm: 11, fta: 11, reb: 34, stl: 6, blk: 0 }],
    career_players: [{ name: ATTACK, gp: 36, pts: 875, threes: 82, ftm: 62, fta: 83, reb: 194, stl: 24, blk: 2 }],
    awards: [{ name: ATTACK, awards: [ATTACK, "5× League MVP"] }],
    game_days: [
      { kind: "regular", week: 1, round: null, date: "2026-09-28", mvp: ATTACK, note: null, games: [
        { time: "7:00 PM", team1: ATTACK, score1: 64, team2: "Xiao Long Ballers", score2: 44, result: null, notes: [ATTACK, "Eliminated"], sort_order: 1 },
      ] },
    ],
  };
  const table = Object.keys(tables).find(t => url.includes(`/rest/v1/${t}?`));
  return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(tables[table]) });
}

async function loadWithFakeDatabase() {
  const ctx = { fetch: fakeFetch, encodeURIComponent };
  vm.createContext(ctx);
  const code = ["config.js", "data.js"].map(f => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
  vm.runInContext(code + `;this.load = async () => { await loadStats();
    return { players, allTimePlayers, leagueAwards, schedule, makeSafe }; };`, ctx);
  return ctx.load();
}

test("harmful text in every kind of field comes out as plain display text", async () => {
  const d = await loadWithFakeDatabase();
  assert.equal(d.players[0].name, SAFE);
  assert.equal(d.players[0].team, SAFE);
  assert.equal(d.allTimePlayers[0].name, SAFE);
  assert.equal(d.leagueAwards[0].name, SAFE);
  assert.equal(d.leagueAwards[0].awards[0], SAFE);
  assert.equal(d.schedule[0].mvp, SAFE);
  assert.equal(d.schedule[0].games[0][1], SAFE); // team 1
  assert.equal(d.schedule[0].games[0][6][0], SAFE); // small note
});

test("no field still contains a raw < or > after loading", async () => {
  const d = await loadWithFakeDatabase();
  const all = JSON.stringify([d.players, d.allTimePlayers, d.leagueAwards, d.schedule]);
  assert.ok(!all.includes("<") && !all.includes(">"), "found a raw < or > in the loaded data");
});

test("normal text and numbers are unchanged", async () => {
  const d = await loadWithFakeDatabase();
  assert.equal(d.players[0].pts, 151);
  assert.equal(d.schedule[0].games[0][2], 64);
  assert.equal(d.schedule[0].games[0][3], "Xiao Long Ballers");
  assert.equal(d.leagueAwards[0].awards[1], "5× League MVP");
  assert.equal(d.schedule[0].date, "9/28/2026");
  assert.equal(d.makeSafe(null), null);
  assert.equal(d.makeSafe("#1 Lago Boys"), "#1 Lago Boys");
});
