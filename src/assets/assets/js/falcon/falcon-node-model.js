/*
 * FALCON node, Build 2 (in the yard since 10 December 2026).
 * A hand-built three.js model: a simplified drawing of the node, not a CAD file. The parts and where they sit
 * follow the real node; the post mount and the cable runs are drawn tidily, and positions inside the box are
 * approximate.
 *
 * Units are millimetres. Y is up. +Z is the front (towards the water bowl).
 * +X is the viewer's right when facing the front.
 * Needs three.js r128 (the copy in this folder). The viewer in falcon-viewer.js draws it.
 *
 * Inside the box:  Raspberry Pi 4 with the audio HAT, the PoE splitter, the PoE extender, the rain-sensor chip.
 * Outside the box: the network camera on its bracket under the box; under the black hood on the lid the USB
 *                  microphone and the weather sensor; the rain plate on the hood. Every cable leaves from underneath.
 */
function buildFalconNode(THREE) {
  var root = new THREE.Group(); root.name = 'FALCON_node_build2';
  var node = new THREE.Group(); node.name = 'node'; root.add(node);              // the box and everything fixed to it
  var base = new THREE.Group(); base.name = 'box_base'; node.add(base);
  var inside = new THREE.Group(); inside.name = 'inside'; node.add(inside);
  var lidAsm = new THREE.Group(); lidAsm.name = 'lid_and_hood'; node.add(lidAsm);
  var mount = new THREE.Group(); mount.name = 'post_and_bracket'; root.add(mount);
  var leads = new THREE.Group(); leads.name = 'cables_below'; root.add(leads);
  var scenery = new THREE.Group(); scenery.name = 'scenery'; root.add(scenery);

  function M(color, o) {
    var p = { color: color, roughness: 0.78, metalness: 0.04 };
    if (o) for (var k in o) p[k] = o[k];
    var m = new THREE.MeshStandardMaterial(p); m.color.convertSRGBToLinear(); return m;
  }
  function flat(color, o) {
    var p = { color: color }; if (o) for (var k in o) p[k] = o[k];
    var m = new THREE.MeshBasicMaterial(p); m.color.convertSRGBToLinear(); return m;
  }
  var DS = THREE.DoubleSide;
  var mats = {
    shell: M(0xc3c8c2, { side: DS }), lid: M(0xcdd1cb, { side: DS }), trim: M(0x1b1d1f, { roughness: 0.55 }),
    screw: M(0x9aa0a6, { metalness: 0.8, roughness: 0.3 }), dark: flat(0x0a0b0b, { side: DS }),
    pi: M(0x2e8b57), hat: M(0x2c5fb3), silk: M(0xf2f4f0), port: M(0xb9bec4, { metalness: 0.65, roughness: 0.35 }),
    usb3: M(0x2f6fd0), black: M(0x17191b), pin: M(0xd9b24a, { metalness: 0.7, roughness: 0.35 }),
    splitter: M(0x24272a, { metalness: 0.45, roughness: 0.5 }), chip: M(0x2a63b8), pot: M(0x3f86e0),
    extender: M(0xf0f1ed, { roughness: 0.62 }), ledg: M(0x3fae6a, { roughness: 0.4 }),
    foam: M(0x34363a, { roughness: 1 }), hood: M(0x141516, { roughness: 0.42, metalness: 0.12, side: DS }),
    windscreen: M(0x55585d, { roughness: 1 }),
    camw: M(0xeef0ec, { roughness: 0.46, metalness: 0.02, side: DS }), camtrim: M(0xd5d8d3, { roughness: 0.5 }),
    camface: M(0x15181b, { roughness: 0.14, metalness: 0.35 }), lens: M(0x0b0c0d, { roughness: 0.3, metalness: 0.5 }),
    glass: M(0x1f2a4a, { roughness: 0.05, metalness: 0.5 }), led: M(0x5a2a2e, { roughness: 0.2, metalness: 0.3 }),
    plate: M(0x6f4c2f), copper: M(0xc67c43, { metalness: 0.7, roughness: 0.35 }), bme: M(0x2f3f96),
    cable: M(0x121314, { roughness: 0.6 }), yellow: M(0xe0a53a), red: M(0xc8463c),
    post: M(0x6a4631, { roughness: 0.95 }), steel: M(0xa4abb0, { metalness: 0.55, roughness: 0.42 }),
    badge: M(0x2d5a48, { roughness: 0.6 }), ink: M(0xf6f7f8, { roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    print: M(0x2d5a48, { roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    ground: M(0xb9ad95, { roughness: 1, transparent: true, depthWrite: false }), bowl: M(0x9c9a90, { roughness: 0.95 }), water: M(0x58786a, { roughness: 0.15, metalness: 0.2 }),
    cone: flat(0x326f78, { transparent: true, opacity: 0.2, side: DS, depthWrite: false })
  };

  function box(g, w, h, d, m, x, y, z, name) {
    var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); if (name) b.name = name; g.add(b); return b;
  }
  function cyl(g, r, len, m, x, y, z, axis, name, seg) {
    var c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg || 24), m);
    if (axis === 'x') c.rotation.z = Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2;
    c.position.set(x, y, z); if (name) c.name = name; g.add(c); return c;
  }
  function run(g, pts, r, m, name, bend) {                    // a cable laid in straight runs, with a rounded corner at every turn
    var v = pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }), path = new THREE.CurvePath(), from = v[0];
    for (var n = 1; n < v.length - 1; n++) {
      var a = v[n].clone().sub(v[n - 1]), b = v[n + 1].clone().sub(v[n]);
      var k = Math.min((bend && bend.length ? bend[n - 1] : bend) || 6, a.length() / 2, b.length() / 2);
      var p0 = v[n].clone().sub(a.normalize().multiplyScalar(k)), p1 = v[n].clone().add(b.normalize().multiplyScalar(k));
      if (from.distanceTo(p0) > 0.01) path.add(new THREE.LineCurve3(from, p0));
      path.add(new THREE.QuadraticBezierCurve3(p0, v[n], p1)); from = p1;
    }
    path.add(new THREE.LineCurve3(from, v[v.length - 1]));
    var t = new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(16, Math.round(path.getLength() / 2)), r, 10, false), m); if (name) t.name = name; g.add(t); return t;
  }
  function clip(g, x, y, z, w, h, d, name) { return box(g, w, h, d, mats.black, x, y, z, name || 'cable_clip'); }
  function disc(g, r, x, y, z, face, m) {
    var h = new THREE.Mesh(new THREE.CircleGeometry(r, 20), m || mats.dark);
    if (face === 'y') h.rotation.x = Math.PI / 2; if (face === 'x') h.rotation.y = Math.PI / 2;
    h.position.set(x, y, z); g.add(h); return h;
  }
  function rrect(w, h, r) {                                  // rounded rectangle centred on the origin
    var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  function slab(g, shape, depth, m, x, y, z, name) {         // shape extruded along +Z from z
    var geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: 6 });
    var s = new THREE.Mesh(geo, m); s.position.set(x, y, z); if (name) s.name = name; g.add(s); return s;
  }
  function ring(w, h, r, t) { var s = rrect(w, h, r); s.holes.push(rrect(w - 2 * t, h - 2 * t, Math.max(0.5, r - t))); return s; }
  function halfShell(r, len) {                               // the upper half of a tube, open below, lying along Z
    var c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 48, 1, true, Math.PI / 2, Math.PI)); c.rotation.x = Math.PI / 2; return c;
  }

  // ---------------------------------------------------------------- enclosure
  // IP65 ABS junction box, 115 wide x 195 tall x 75 deep, standing upright. Base at the back, shallow lid at the front.
  var W = 115, H = 195, ZB = -37.5, ZF = 37.5, ZL = 18.5, T = 2.6, RC = 9, ZW = ZB + T;
  slab(base, rrect(W, H, RC), T, mats.shell, 0, H / 2, ZB, 'back_wall');
  slab(base, ring(W, H, RC, T), ZL - ZB, mats.shell, 0, H / 2, ZB, 'base_walls');
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c) {                      // corner screw pillars inside the base
    var px = c[0] * (W / 2 - 8), py = H / 2 + c[1] * (H / 2 - 8);
    cyl(base, 5.2, ZL - ZW, mats.shell, px, py, (ZL + ZW) / 2, 'z'); disc(base, 1.7, px, py, ZL + 0.05, 'z');
  });
  slab(lidAsm, rrect(W, H, RC), T, mats.lid, 0, H / 2, ZF - T, 'lid_face');
  slab(lidAsm, ring(W, H, RC, T), ZF - ZL - T, mats.lid, 0, H / 2, ZL, 'lid_walls');
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c) {                      // lid screws
    var px = c[0] * (W / 2 - 8), py = H / 2 + c[1] * (H / 2 - 8);
    disc(lidAsm, 4.2, px, py, ZF + 0.05, 'z'); cyl(lidAsm, 3, 1.2, mats.screw, px, py, ZF + 0.3, 'z', 'lid_screw');
  });
  slab(lidAsm, ring(W + 1.2, H + 1.2, RC + 0.6, 1.2), 5, mats.trim, 0, H / 2, ZL - 2.5, 'lid_seam');   // dark seal where the lid meets the base

  // The FALCON mark on the lid, above the hood: the green tile with the white falcon from the app icon, and the name.
  var mark = new THREE.Group(); mark.name = 'falcon_mark'; lidAsm.add(mark);
  var MK = { x: 0, y: 153, size: 32, z: ZF + 0.3 };
  function bar(x1, y1, x2, y2, w, m, z) {                     // a straight stroke of the mark, lying flat on the lid
    var len = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));
    var b = new THREE.Mesh(new THREE.PlaneGeometry(len, w), m); b.position.set((x1 + x2) / 2, (y1 + y2) / 2, z); b.rotation.z = Math.atan2(y2 - y1, x2 - x1); mark.add(b); return b;
  }
  slab(mark, rrect(MK.size, MK.size, MK.size * 12 / 64), 0.6, mats.badge, MK.x, MK.y, ZF, 'mark_tile');
  var U = MK.size / 64, ux = function (x) { return MK.x + (x - 32) * U; }, uy = function (y) { return MK.y + (32 - y) * U; };
  var bird = new THREE.Shape();
  [[13, 16], [29, 23], [39, 30], [48, 27], [43, 35], [49, 43], [34, 39], [25, 49], [26, 33]].forEach(function (p, n) { if (n) bird.lineTo(ux(p[0]), uy(p[1])); else bird.moveTo(ux(p[0]), uy(p[1])); });
  var falcon = new THREE.Mesh(new THREE.ShapeGeometry(bird), mats.ink); falcon.position.z = ZF + 0.85; falcon.name = 'mark_falcon'; mark.add(falcon);
  bar(ux(29), uy(23), ux(41), uy(16), 2 * U, mats.ink, ZF + 0.85); bar(ux(41), uy(16), ux(37), uy(26), 2 * U, mats.ink, ZF + 0.85);
  // FALCON in plain strokes, so it looks the same on every device (no font is loaded).
  var LH = 8.4, LW = 1.55, LY = 117, LX = MK.x - 23.3;
  function stroke(x1, y1, x2, y2) { return bar(LX + x1, LY + y1, LX + x2, LY + y2, LW, mats.print, MK.z); }
  function arc(cx, from, sweep) {
    var a = new THREE.Mesh(new THREE.RingGeometry(LH / 2 - LW, LH / 2, 44, 1, from, sweep), mats.print); a.position.set(LX + cx, LY + LH / 2, MK.z); mark.add(a); return a;
  }
  stroke(LW / 2, 0, LW / 2, LH); stroke(0, LH - LW / 2, 5, LH - LW / 2); stroke(0, LH * 0.5, 4, LH * 0.5);                      // F
  stroke(7.1, 0, 9.9, LH); stroke(12.7, 0, 9.9, LH); stroke(8.3, 2.6, 11.5, 2.6);                                              // A
  stroke(15.2 + LW / 2, 0, 15.2 + LW / 2, LH); stroke(15.2, LW / 2, 19.8, LW / 2);                                              // L
  arc(25.8, 0.84, 2 * Math.PI - 1.68);                                                                                         // C
  arc(34.6, 0, 2 * Math.PI);                                                                                                   // O
  stroke(40.4 + LW / 2, 0, 40.4 + LW / 2, LH); stroke(46.6 - LW / 2, 0, 46.6 - LW / 2, LH); stroke(40.4 + LW / 2, LH - 0.5, 46.6 - LW / 2, 0.5);   // N

  // Holes. Underneath: one 25 mm hole that four cables share. The camera's bracket is screwed on where Build 1 had
  // its nine sound holes, and the camera's lead goes in under the bracket.
  var HOLE = { x: -20, z: -10, r: 12.5 };
  disc(base, HOLE.r, HOLE.x, -0.06, HOLE.z, 'y'); disc(base, HOLE.r, HOLE.x, T + 0.06, HOLE.z, 'y');
  var CB = { x: 26, z: -10, r: 27, t: 7 };                    // the round base of the camera's bracket
  disc(base, 6, CB.x, T + 0.06, CB.z, 'y');                   // seen from inside only: outside, the bracket covers it
  disc(base, 1.5, -W / 2 - 0.06, H - 17, -14, 'x'); disc(base, 1.5, -W / 2 - 0.06, H - 17, -6, 'x');   // two small holes high on the left side

  // ---------------------------------------------------------------- inside the box (fixed to the back wall)
  // Raspberry Pi 4, upright with its USB and Ethernet sockets pointing down, on the right.
  var PX = 23, PYB = 63, PZ = ZW + 6;                         // board centre x, bottom edge y, board plane z
  var PYC = PYB + 42.5;
  box(inside, 56, 85, 1.6, mats.pi, PX, PYC, PZ, 'raspberry_pi_4');
  box(inside, 16, 21, 13.5, mats.port, PX + 18.5, PYB + 7.5, PZ + 7.5, 'pi_ethernet');
  box(inside, 13.2, 17.5, 15.5, mats.port, PX, PYB + 5.8, PZ + 8.5, 'pi_usb3'); box(inside, 11, 1.2, 4.5, mats.usb3, PX, PYB - 2.6, PZ + 12);
  box(inside, 13.2, 17.5, 15.5, mats.port, PX - 18, PYB + 5.8, PZ + 8.5, 'pi_usb2');
  box(inside, 3.2, 9, 3.2, mats.port, PX - 27, PYB + 74, PZ + 2.4, 'pi_usb_c');
  box(inside, 5, 51, 9, mats.black, PX + 24.5, PYB + 52.5, PZ + 5.3, 'gpio_header');
  // Waveshare DA7212 audio HAT on a stacking header, kept from Build 1 as a fallback: blue board over the upper part of the Pi.
  var HZ = PZ + 13;
  box(inside, 56, 65, 1.6, mats.hat, PX, PYB + 52.5, HZ, 'audio_hat_da7212');
  [22, 48].forEach(function (dy) {
    var r = new THREE.Mesh(new THREE.TorusGeometry(11, 0.45, 6, 40), mats.silk); r.position.set(PX - 6, PYB + 20 + dy, HZ + 0.9); inside.add(r);
  });
  box(inside, 3.6, 2.6, 1.1, mats.port, PX - 22, PYB + 26, HZ + 1.3, 'microphone'); box(inside, 3.6, 2.6, 1.1, mats.port, PX - 22, PYB + 80, HZ + 1.3, 'microphone');
  for (var p = 0; p < 20; p++) box(inside, 1.1, 1.1, 7, mats.pin, PX + 24.5, PYB + 28.4 + p * 2.54, HZ + 4, 'header_pin');
  // PoE splitter: black finned block on the left. Power and data come in on one lead; it feeds the Pi.
  var SX = -36, SY = 86;
  box(inside, 30, 100, 22, mats.splitter, SX, SY, ZW + 11, 'poe_splitter');
  for (var f = -3; f <= 3; f++) box(inside, 2.1, 98, 2.4, mats.splitter, SX + f * 3.9, SY, ZW + 23);
  box(inside, 15, 4, 12, mats.port, SX - 5, SY - 51, ZW + 11); box(inside, 15, 4, 12, mats.port, SX + 8, SY - 51, ZW + 11);
  // PoE extender: a white box in front of the splitter. The cable from the house goes into its top end; its two
  // outputs, at the bottom end, feed the camera and the splitter.
  var EXX = -32.5, EXY = 58, EXL = 88, EXZ = ZW + 36.5;      // centre x, bottom y, length, centre z (it is 22 mm deep)
  box(inside, 44, EXL, 22, mats.extender, EXX, EXY + EXL / 2, EXZ, 'poe_extender');
  box(inside, 15, 4, 12, mats.port, EXX - 10, EXY - 1.5, EXZ, 'extender_out_splitter'); box(inside, 15, 4, 12, mats.port, EXX + 10, EXY - 1.5, EXZ, 'extender_out_camera');
  box(inside, 15, 4, 12, mats.port, EXX, EXY + EXL + 1.5, EXZ, 'extender_in');
  [-1, 1].forEach(function (s) { cyl(inside, 1.4, 1, mats.ledg, EXX + s * 7, EXY + 10, EXZ + 11.2, 'z', 'extender_light'); });
  // Rain-sensor chip (LM393 comparator board): small blue board with a trimmer, top left.
  var CX = -30, CY = 166;
  box(inside, 32, 14, 1.6, mats.chip, CX, CY, ZW + 4, 'rain_sensor_chip'); box(inside, 6.5, 6.5, 5, mats.pot, CX + 3, CY, ZW + 7.3);
  box(inside, 2.6, 10, 6, mats.black, CX + 14, CY, ZW + 7.5); box(inside, 2.6, 5, 6, mats.black, CX - 14, CY, ZW + 7.5);

  // Cables inside. The cable from the house and the three leads from the hood come up through the big hole;
  // the camera's lead comes up under its bracket.
  run(inside, [[HOLE.x - 3, 1.5, HOLE.z], [HOLE.x - 3, 20, HOLE.z], [-7.6, 20, -5], [-7.6, 154, -5], [EXX, 154, EXZ], [EXX, EXY + EXL + 3.5, EXZ]], 2.6, mats.cable, 'ethernet_in', [6, 8, 8, 2]);
  run(inside, [[EXX - 10, EXY - 3.5, EXZ], [EXX - 10, 27, EXZ], [SX - 5, 27, ZW + 11], [SX - 5, 33.5, ZW + 11]], 2.3, mats.cable, 'extender_to_splitter', [6, 3]);
  var CPL = { x: CB.x, y: 24, z: CB.z };                      // a round waterproof socket on the end of the camera's lead
  cyl(inside, 7, 20, mats.black, CPL.x, CPL.y, CPL.z, null, 'camera_lead_socket');
  run(inside, [[EXX + 10, EXY - 3.5, EXZ], [EXX + 10, 42, EXZ], [CPL.x, 42, EXZ], [CPL.x, 42, CPL.z], [CPL.x, CPL.y + 10, CPL.z]], 2.3, mats.cable, 'extender_to_camera', [5, 6, 4]);
  run(inside, [[CPL.x, CPL.y - 10, CPL.z], [CPL.x, -6, CPL.z]], 2.4, mats.cable, 'camera_lead_in');
  run(inside, [[SX + 8, 33.5, ZW + 11], [SX + 8, 22, ZW + 7], [PX + 18.5, 22, ZW + 7], [PX + 18.5, PYB - 2.5, PZ + 7.5]], 2.3, mats.cable, 'splitter_to_pi_ethernet');
  run(inside, [[SX + 6, SY + 50.5, ZW + 11], [SX + 6, 146, ZW + 11], [PX - 33, 146, PZ + 2.4], [PX - 33, PYB + 74, PZ + 2.4], [PX - 28.6, PYB + 74, PZ + 2.4]], 1.7, mats.cable, 'splitter_usb_c_power', 3.5);
  run(inside, [[HOLE.x + 2.5, 1.5, HOLE.z + 7], [HOLE.x + 2.5, 12, HOLE.z + 7], [PX - 18, 12, PZ + 9], [PX - 18, PYB - 14.5, PZ + 9]], 1.5, mats.cable, 'microphone_usb_in');
  box(inside, 12, 14, 6.5, mats.black, PX - 18, PYB - 8, PZ + 9, 'microphone_usb_plug');
  // Rain plate lead and weather sensor lead: side by side up the back wall, between the splitter and the Pi.
  var UPX = HOLE.x + 3.5, UPZ = ZW + 2.4;
  run(inside, [[UPX, 1.5, HOLE.z - 7], [UPX, 14, UPZ], [UPX, 150, UPZ], [CX - 20.5, 150, UPZ], [CX - 20.5, CY, ZW + 5], [CX - 15.4, CY, ZW + 7.5]], 1.2, mats.cable, 'rain_plate_lead_in', 4);
  var WX = PX + 18.5;                                         // the weather lead comes forward beside the three wires and goes into its plug from above
  run(inside, [[HOLE.x + 7.5, 1.5, HOLE.z + 1], [UPX + 3.2, 16, UPZ], [UPX + 3.2, 156, UPZ], [WX, 156, UPZ], [WX, 150, HZ + 10], [WX, PYB + 51, HZ + 10], [PX + 24.5, PYB + 51, HZ + 10], [PX + 24.5, PYB + 45, HZ + 10]], 1.3, mats.cable, 'weather_sensor_lead_in', 4);
  box(inside, 7.6, 11, 6.5, mats.black, PX + 24.5, PYB + 41, HZ + 8.2, 'jumper_plug');
  // Chip to the Pi: three wires side by side (power, ground, signal) along the top and down to the pin header.
  [[mats.red, 1], [mats.cable, 0], [mats.yellow, -1]].forEach(function (w) {
    var o = w[1] * 1.9;
    run(inside, [[CX + 15.4, CY + o, ZW + 7.5], [PX + 24.5 + o, CY + o, HZ + 10], [PX + 24.5 + o, PYB + 64, HZ + 10]], 0.7, w[0], 'rain_chip_to_pi', 5 + o);
  });
  box(inside, 7.6, 8.6, 6.5, mats.black, PX + 24.5, PYB + 60, HZ + 8.2, 'jumper_plug');

  // ---------------------------------------------------------------- the hood on the lid
  // Low on the lid, a black hood pointed slightly down. In Build 1 it held the camera; now the USB microphone sits
  // where the camera was, with the weather sensor below it, in the same foam frame.
  var head = new THREE.Group(); head.name = 'hood_head'; lidAsm.add(head);
  var HEADY = 30, HEADTILT = 0.16;
  head.position.set(0, HEADY, ZF); head.rotation.x = HEADTILT;
  var R = 47, LEN = 86, HY = -12;                             // hood radius, length, and its axis height relative to the microphone
  var hood = halfShell(R, LEN); hood.material = mats.hood; hood.position.set(0, HY, LEN / 2 - 2); hood.name = 'hood'; head.add(hood);
  box(head, 1.2, 12, LEN, mats.hood, -R + 0.4, HY - 6, LEN / 2 - 2, 'hood_side'); box(head, 1.2, 12, LEN, mats.hood, R - 0.4, HY - 6, LEN / 2 - 2, 'hood_side');
  var rim = new THREE.Mesh(new THREE.TorusGeometry(R, 1.3, 8, 48, Math.PI), mats.trim); rim.position.set(0, HY, LEN - 2); rim.name = 'hood_rim'; head.add(rim);
  var back = new THREE.Mesh(new THREE.CircleGeometry(R, 48, 0, Math.PI), mats.hood); back.position.set(0, HY, 0.8); back.name = 'hood_back'; head.add(back);
  box(head, 2 * R - 1.2, 12, 1, mats.hood, 0, HY - 6, 0.8, 'hood_back_lower');
  // Foam frame: two posts and a bottom bar, with rails back to the lid, and a block between the posts where the camera board was.
  var BZ = 60;                                                // the plane where the camera board sat
  box(head, 16, 70, 24, mats.foam, -27, -17, BZ + 2, 'foam_post'); box(head, 16, 70, 24, mats.foam, 27, -17, BZ + 2, 'foam_post');
  box(head, 70, 14, 24, mats.foam, 0, -45, BZ + 2, 'foam_bar');
  box(head, 16, 44, BZ - 12, mats.foam, -27, -4, (BZ - 10) / 2 - 1, 'foam_rail'); box(head, 16, 44, BZ - 12, mats.foam, 27, -4, (BZ - 10) / 2 - 1, 'foam_rail');
  box(head, 38, 14, 16, mats.foam, 0, -2, BZ - 4, 'foam_block');
  // USB clip-on microphone: a small black capsule in a foam windscreen, clipped in the block and pointing out of the hood.
  var mic = new THREE.Group(); mic.name = 'usb_microphone'; head.add(mic);
  mic.position.set(0, 1, BZ + 6);
  cyl(mic, 3.8, 16, mats.black, 0, 0, -2, 'z', 'microphone_capsule');
  var ws = new THREE.Mesh(new THREE.SphereGeometry(8.6, 22, 16), mats.windscreen); ws.scale.set(1, 1, 1.3); ws.position.set(0, 0, 10); ws.name = 'microphone_windscreen'; mic.add(ws);
  box(mic, 6.5, 11, 9, mats.black, 0, -6, -6, 'microphone_clip');
  // Weather sensor (BME280) just below the microphone, set into the frame.
  var bme = new THREE.Group(); bme.name = 'weather_sensor_bme280'; head.add(bme);
  box(bme, 20, 26, 1.6, mats.bme, 0, 0, 0, 'bme280_board'); box(bme, 2.6, 2.6, 1.1, mats.port, 4, -5, 1.3, 'bme280_sensor_can');
  for (var q = -2.5; q <= 2.5; q++) box(bme, 1, 5, 1, mats.pin, q * 2.54, 10.5, 2.6);
  bme.position.set(-2, -30, BZ + 3); bme.rotation.x = -0.5;
  // Rain plate on top of the hood, leaning back against the lid, copper side up.
  var rain = new THREE.Group(); rain.name = 'rain_plate'; head.add(rain);
  box(rain, 54, 1.6, 40, mats.plate, 0, 0, 0, 'rain_plate_board');
  box(rain, 50, 0.35, 1.5, mats.copper, 0, 1, -17.5); box(rain, 50, 0.35, 1.5, mats.copper, 0, 1, 17.5);
  for (var c = -11; c <= 11; c++) box(rain, 1.25, 0.35, 31, mats.copper, c * 2.1, 1, c % 2 ? 2.2 : -2.2);
  box(rain, 2.6, 6, 5.2, mats.black, -28, 1.6, 0, 'rain_plate_pins');
  rain.position.set(0, HY + R + 15.5, 15.5); rain.rotation.x = Math.PI / 4 - HEADTILT;
  // Leads that start under the hood. Each runs back to the lid, down its face and under the box to the big hole.
  function fromHead(x, y, z) { head.updateMatrix(); var v = new THREE.Vector3(x, y, z).applyMatrix4(head.matrix); return [v.x, v.y, v.z]; }
  function toLid(p, z) { return [p[0], p[1] + (p[2] - z) * Math.tan(HEADTILT), z]; }    // straight back along the hood's axis to the lid
  var usb0 = fromHead(0, -2, BZ - 13), usbZ = ZF + 3.2, usbX = HOLE.x + 2.5, usb1 = toLid(usb0, usbZ);
  run(lidAsm, [usb0, usb1, [usbX, usb1[1], usbZ], [usbX, -3.4, usbZ], [usbX, -3.4, HOLE.z + 7], [usbX, 1.5, HOLE.z + 7]], 1.5, mats.cable, 'microphone_usb_lead');
  var bme0 = fromHead(-2, -21, BZ - 4), bmeZ = ZF + 2.6, bmeX = HOLE.x + 7.5, bme1 = toLid(bme0, bmeZ);
  run(lidAsm, [bme0, bme1, [bmeX, bme1[1], bmeZ], [bmeX, -2.8, bmeZ], [bmeX, -2.8, HOLE.z + 1], [bmeX, 1.5, HOLE.z + 1]], 1.3, mats.cable, 'weather_sensor_lead', 5);
  rain.updateMatrix();
  var pin0 = new THREE.Vector3(-29.5, 1.6, 0).applyMatrix4(rain.matrix).applyMatrix4(head.matrix), rainZ = ZF + 2.4, rainX = -52;
  run(lidAsm, [[pin0.x, pin0.y, pin0.z], [pin0.x, pin0.y, rainZ], [rainX, pin0.y, rainZ], [rainX, -2.6, rainZ], [rainX, -2.6, HOLE.z - 7], [HOLE.x + 3.5, -2.6, HOLE.z - 7], [HOLE.x + 3.5, 1.5, HOLE.z - 7]], 1.2, mats.cable, 'rain_plate_lead', 5);
  // Small clips hold the leads where they run on the box.
  clip(lidAsm, rainX, 54, rainZ, 5.6, 3.2, 3.6); clip(lidAsm, rainX, 20, rainZ, 5.6, 3.2, 3.6); clip(lidAsm, -36, -2.8, HOLE.z - 7, 3.4, 3.6, 5.2);
  clip(lidAsm, (usbX + bmeX) / 2, -3.2, 22, 12.5, 4.6, 3.4);

  // ---------------------------------------------------------------- the network camera, under the box
  // A white bullet camera on its three-joint bracket. The bracket's round base is screwed under the box, and the
  // bracket is turned 90 degrees, so the camera looks straight ahead and a little down.
  var ipc = new THREE.Group(); ipc.name = 'network_camera'; lidAsm.add(ipc);           // drawn with the lid, so that it fades away with it in the inside view
  ipc.position.set(CB.x, 0, CB.z);
  cyl(ipc, CB.r, CB.t, mats.camw, 0, -CB.t / 2, 0, null, 'bracket_base', 48);
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (s) { cyl(ipc, 2.3, 0.8, mats.screw, s[0] * 14, -CB.t - 0.3, s[1] * 14, null, 'bracket_screw'); });
  cyl(ipc, 8.5, 22, mats.camw, 0, -CB.t - 11, 0, null, 'bracket_stem');
  var knuckle = new THREE.Mesh(new THREE.SphereGeometry(11, 24, 16), mats.camw); knuckle.position.set(0, -33, 0); knuckle.name = 'bracket_joint'; ipc.add(knuckle);
  var CAM = { y: -46, z: 32, tilt: 0.06 };                    // where the bracket's arm meets the top of the camera, and how far it looks down
  run(ipc, [[0, -33, 0], [0, CAM.y + 1, CAM.z - 4]], 6.5, mats.camw, 'bracket_arm');
  var bullet = new THREE.Group(); bullet.name = 'camera_body'; ipc.add(bullet);
  bullet.position.set(0, CAM.y, CAM.z); bullet.rotation.x = CAM.tilt;
  var BW = 62, BH = 64, BR = 20, BL = 150, BB = -55, BY = -33;  // housing width, height, corner radius, length, back end, centre height
  var FRONT = BB + BL;
  slab(bullet, rrect(BW, BH, BR), BL, mats.camw, 0, BY, BB, 'camera_housing');
  slab(bullet, rrect(BW - 6, BH - 6, BR - 3), 5, mats.camtrim, 0, BY, BB - 5, 'camera_back');
  box(bullet, 22, 6, 30, mats.camw, 0, BY + BH / 2 + 2, -2, 'bracket_clamp');
  var visor = halfShell(38, 82); visor.material = mats.camw; visor.position.set(0, BY, FRONT - 41 + 16); visor.name = 'sun_visor'; bullet.add(visor);
  slab(bullet, rrect(BW - 8, BH - 8, BR - 4), 1.2, mats.camface, 0, BY, FRONT, 'camera_front');
  cyl(bullet, 10.5, 5, mats.lens, 0, BY + 8, FRONT + 2.5, 'z', 'camera_lens'); cyl(bullet, 7, 0.6, mats.glass, 0, BY + 8, FRONT + 5.2, 'z', 'camera_lens_glass');
  [-1, 1].forEach(function (s) { cyl(bullet, 4.8, 1.6, mats.led, s * 15, BY - 12, FRONT + 1.6, 'z', 'camera_light'); });
  // The camera's lead leaves its back end and goes up into the base of the bracket.
  root.updateMatrixWorld(true);
  function onBullet(x, y, z) { var v = new THREE.Vector3(x, y, z).applyMatrix4(bullet.matrix); return [v.x, v.y, v.z]; }
  var tail0 = onBullet(0, BY - 18, BB - 5);
  run(ipc, [tail0, [0, tail0[1], tail0[2] - 6], [0, -16, tail0[2] - 6], [0, -16, -21], [0, -5, -21]], 2.4, mats.cable, 'camera_lead', [6, 8, 5]);

  // ---------------------------------------------------------------- how it is fixed: a bracket on the back, clamped to a post
  // The box stands upright against the post. The hood and the camera are tilted, not the box.
  function fromNode(x, y, z) { node.updateMatrix(); var v = new THREE.Vector3(x, y, z).applyMatrix4(node.matrix); return [v.x, v.y, v.z]; }
  var GROUND = -380;                                          // the camera hangs about 30 cm above the ground
  var POST = { x: -12, w: 30, d: 26, top: 400 }, PLATE = { w: 54, t: 3, over: 17 };
  var postF = ZB - PLATE.t - 0.4, postZ = postF - POST.d / 2;
  box(mount, POST.w, POST.top - GROUND, POST.d, mats.post, POST.x, (POST.top + GROUND) / 2, postZ, 'post');
  box(mount, PLATE.w, H + 2 * PLATE.over, PLATE.t, mats.steel, POST.x, H / 2, ZB - PLATE.t / 2 - 0.2, 'mount_plate');
  [H + PLATE.over - 8, -PLATE.over + 8].forEach(function (y) {  // a band clamp round the post above the box, and one below it
    var bt = 1.6, bw = 9, xl = POST.x - POST.w / 2 - bt / 2 - 0.3, xr = POST.x + POST.w / 2 + bt / 2 + 0.3;
    var zb = postF - POST.d - bt / 2 - 0.3, len = postF + 0.2 - zb;
    box(mount, bt, bw, len, mats.steel, xl, y, zb + len / 2, 'band_clamp'); box(mount, bt, bw, len, mats.steel, xr, y, zb + len / 2, 'band_clamp');
    box(mount, xr - xl + bt, bw, bt, mats.steel, POST.x, y, zb, 'band_clamp'); box(mount, 7, 11, 8, mats.steel, xr + 3.6, y, postZ, 'clamp_screw');
  });

  // ---------------------------------------------------------------- one Ethernet cable away to the house (power and data)
  // Out of the hole, back to the post, down the post to the ground and away along the ground.
  var EX = HOLE.x - 3, ethZ = postF + 3.3, ethY = GROUND + 3.2, ETH_DIR = [0.96, -0.28], ETH_LEN = 1100;   // along the ground to the right and a little back, out of every picture
  run(leads, [[EX, 1.5, HOLE.z], [EX, -32, HOLE.z], [POST.x, -32, ethZ], [POST.x, ethY, ethZ], onCable(ETH_LEN, 0)], 3, mats.cable, 'ethernet_cable_to_house', [15, 15, 34]);
  [-90, -180, -270].forEach(function (y) { clip(leads, POST.x, y, ethZ + 0.4, 12, 6, 8); });
  function onCable(d, up) { return [POST.x + ETH_DIR[0] * d, ethY + (up === undefined ? 3 : up), ethZ + ETH_DIR[1] * d]; }   // a point on the run along the ground, d mm from the post

  // ---------------------------------------------------------------- the place: ground, post foot, water bowl about two metres in front
  var pad = new THREE.Mesh(new THREE.CircleGeometry(430, 56), mats.ground); pad.rotation.x = -Math.PI / 2; pad.position.set(30, GROUND, 70); pad.name = 'ground_patch'; pad.renderOrder = 1; root.add(pad);
  if (typeof document !== 'undefined') {                      // fade the patch out towards its edge
    var cv = document.createElement('canvas'); cv.width = cv.height = 128; var cx = cv.getContext('2d');
    var gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(0.62, '#fff'); gr.addColorStop(1, '#000');
    cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128); mats.ground.alphaMap = new THREE.CanvasTexture(cv);
  }
  var far = new THREE.Mesh(new THREE.CircleGeometry(2900, 72), mats.ground); far.rotation.x = -Math.PI / 2; far.position.set(0, GROUND - 0.5, 1100); far.name = 'ground'; far.renderOrder = 1; scenery.add(far);
  var BOWL = { x: CB.x, z: 2150, r: 250 };
  var dish = new THREE.Mesh(new THREE.CylinderGeometry(BOWL.r, BOWL.r - 40, 60, 48), mats.bowl); dish.position.set(BOWL.x, GROUND + 30, BOWL.z); dish.name = 'water_bowl'; scenery.add(dish);
  var water = new THREE.Mesh(new THREE.CircleGeometry(BOWL.r - 22, 48), mats.water); water.rotation.x = -Math.PI / 2; water.position.set(BOWL.x, GROUND + 60.6, BOWL.z); water.name = 'water'; scenery.add(water);
  // What the camera looks at: a soft fan on the ground from under the lens out past the bowl. A sketch, not a measured field of view.
  root.updateMatrixWorld(true);
  var lens0 = new THREE.Vector3(0, BY + 8, FRONT + 5).applyMatrix4(bullet.matrixWorld);
  var FAN = { reach: 2500, half: 0.72 };
  var fan = new THREE.Mesh(new THREE.CircleGeometry(FAN.reach, 48, Math.PI / 2 - FAN.half, 2 * FAN.half), mats.cone);
  fan.rotation.x = -Math.PI / 2; fan.rotation.z = Math.PI; fan.position.set(lens0.x, GROUND + 1, lens0.z); fan.name = 'camera_view'; fan.renderOrder = 3; scenery.add(fan);
  var sight = new THREE.Line(new THREE.BufferGeometry().setFromPoints([lens0, new THREE.Vector3(BOWL.x, GROUND + 62, BOWL.z)]), new THREE.LineDashedMaterial({ color: 0x326f78, dashSize: 40, gapSize: 26 }));
  sight.computeLineDistances(); sight.name = 'line_of_sight'; scenery.add(sight);
  scenery.visible = false;

  // The lid and the hood fade away together in the inside view, so they get their own materials.
  var faders = [];
  [lidAsm].forEach(function (g) {
    var own = {};
    g.traverse(function (o) { if (!o.isMesh) return; var k = o.material.uuid; if (!own[k]) { own[k] = o.material.clone(); faders.push(own[k]); } o.material = own[k]; });
  });

  // ---------------------------------------------------------------- views and callouts
  // A view is a camera pose (orbit round `t`: `th` round the vertical axis, `ph` down from straight above, `d` distance)
  // for a wide 4:3 stage and for a tall 4:5 stage on phones. `mode` says what is shown:
  // 'outside' the whole node, 'hood' the node without the camera under it, 'inside' the box with its lid, hood and
  // camera taken away, 'place' the node with the bowl.
  // A callout is a point on a part (`at`, in root coordinates) and where its number sits on the stage
  // in the default pose (`wide` and `tall`, in percent of the stage from the top left).
  function nodePt(x, y, z) { return fromNode(x, y, z); }
  function headPt(x, y, z) { var v = new THREE.Vector3(x, y, z).applyMatrix4(head.matrixWorld); return [v.x, v.y, v.z]; }
  function camPt(x, y, z) { var v = new THREE.Vector3(x, y, z).applyMatrix4(bullet.matrixWorld); return [v.x, v.y, v.z]; }
  function ipcPt(x, y, z) { var v = new THREE.Vector3(x, y, z).applyMatrix4(ipc.matrixWorld); return [v.x, v.y, v.z]; }
  var views = {
    outside: { mode: 'outside', wide: { t: [14, 10, 34], th: 0.55, ph: 1.28, d: 920 }, tall: { t: [10, 8, 34], th: 0.52, ph: 1.28, d: 1040 } },
    hood: { mode: 'hood', wide: { t: [0, 22, 90], th: -0.35, ph: 1.7, d: 380 }, tall: { t: [0, 16, 90], th: -0.3, ph: 1.7, d: 410 } },
    under: { mode: 'outside', wide: { t: [16, -30, 20], th: -1.25, ph: 2.3, d: 640 }, tall: { t: [14, -32, 20], th: -1.25, ph: 2.3, d: 740 } },
    inside: { mode: 'inside', wide: { t: [0, 96, -20], th: 0.2, ph: 1.36, d: 600 }, tall: { t: [0, 96, -20], th: 0.18, ph: 1.36, d: 640 } },
    place: { mode: 'place', wide: { t: [13, -200, 1075], th: 1.4, ph: 1.2, d: 4300 }, tall: { t: [20, -280, 1300], th: 0.3, ph: 0.85, d: 4700 } }
  };
  var callouts = {
    outside: [
      { id: 'box', at: nodePt(40, 178, ZF), wide: [80, 14], tall: [86, 16] },
      { id: 'mount', at: [POST.x + 10, H + 10, ZB - 2], wide: [24, 8], tall: [14, 8] },
      { id: 'rain', at: headPt(10, HY + R + 18, 14), wide: [20, 30], tall: [12, 31] },
      { id: 'hood', at: headPt(-28, HY + R * 0.8, LEN - 16), wide: [18, 48], tall: [10, 49] },
      { id: 'camera', at: camPt(BW / 2, BY, 40), wide: [82, 70], tall: [88, 70] },
      { id: 'cable', at: [POST.x + 3, -170, ethZ + 3], wide: [82, 88], tall: [86, 86] }
    ],
    hood: [
      { id: 'rain', at: headPt(18, HY + R + 16, 20), wide: [82, 14], tall: [86, 14] },
      { id: 'hood', at: headPt(38, HY + R * 0.55, LEN - 6), wide: [88, 40], tall: [91, 38] },
      { id: 'mic', at: headPt(0, 1, BZ + 22), wide: [16, 44], tall: [10, 44] },
      { id: 'weather', at: headPt(-2, -31, BZ + 5), wide: [82, 76], tall: [88, 74] }
    ],
    under: [
      { id: 'hole', at: nodePt(HOLE.x - 6, -0.5, HOLE.z + 4), wide: [16, 30], tall: [10, 30] },
      { id: 'leads', at: nodePt((usbX + bmeX) / 2, -4.5, 12), wide: [62, 14], tall: [66, 14] },
      { id: 'base', at: ipcPt(12, -CB.t - 0.5, -14), wide: [16, 56], tall: [10, 56] },
      { id: 'cable', at: [POST.x, -120, ethZ + 3], wide: [16, 82], tall: [10, 82] }
    ],
    inside: [
      { id: 'chip', at: nodePt(CX + 3, CY, ZW + 8), wide: [18, 16], tall: [12, 18] },
      { id: 'extender', at: nodePt(EXX - 8, EXY + 62, EXZ + 11), wide: [14, 40], tall: [8, 40] },
      { id: 'splitter', at: nodePt(SX - 6, SY - 44, ZW + 22), wide: [16, 64], tall: [9, 64] },
      { id: 'hat', at: nodePt(PX + 14, PYB + 78, HZ + 1), wide: [84, 26], tall: [91, 28] },
      { id: 'pi', at: nodePt(PX + 18.5, PYB + 6, PZ + 15), wide: [84, 58], tall: [91, 58] },
      { id: 'hole', at: nodePt(HOLE.x - 6, T + 0.5, HOLE.z + 2), wide: [18, 84], tall: [11, 83] }
    ],
    place: [
      { id: 'node', at: fromNode(-30, 150, ZF), wide: [70, 14], tall: [24, 12] },
      { id: 'sight', at: [(lens0.x + BOWL.x) / 2, (lens0.y + GROUND + 62) / 2, (lens0.z + BOWL.z) / 2], wide: [50, 26], tall: [84, 50] },
      { id: 'bowl', at: [BOWL.x - BOWL.r * 0.55, GROUND + 62, BOWL.z - 40], wide: [14, 36], tall: [12, 56] },
      { id: 'cable', at: onCable(380), wide: [90, 76], tall: [90, 40] }
    ]
  };
  return { root: root, node: node, base: base, inside: inside, lidAsm: lidAsm, camera: ipc, mount: mount, leads: leads, scenery: scenery, pad: pad,
    faders: faders, mats: mats, views: views, callouts: callouts };
}
if (typeof module !== 'undefined') module.exports = { buildFalconNode: buildFalconNode };
