/**
 * The people on the ranch are the shared wooden peg dolls from the picture kit.
 * Audrey keeps her wide hat; a ribbon, a wave, or a seed sack is painted on top.
 * Sitting splits in two so a bench can pass between the doll and the boots.
 */

import { CAST, SKIN } from '../../cast.js';
import { portrait } from '../../kit/wood.js';

let dollN = 0;

const f = (n) => Math.round(n * 10) / 10;

/** Dress colours from the ranch palette, matching the shared pegs. */
const CLOTH = {
  audrey: 'sage',
  mommy: 'sky',
  daddy: 'oak',
  mia: 'clay',
  olivia: 'ochre',
  bella: 'sage',
  hugh: 'oak',
  luke: 'birch',
  tristan: 'sky',
};

/**
 * The shared portrait is painted for a big card. On the ranch it shrinks until
 * the eyes disappear and the grain reads as a lantern. A wooden head and dress,
 * drawn in the same place, keep the hair and the hat and stay readable.
 */
function readableDoll(k, who, headY, headR, foot) {
  const cloth = k[CLOTH[who] || 'oak'] || k.oak;
  const bodyW = headR * 1.45;
  const bodyTop = headY + headR * 0.72;
  const bodyH = Math.max(10, foot - bodyTop - 1);
  const eye = Math.max(2.2, headR * 0.2);
  const night = k?.night ? 0.82 : 1;
  return `<g opacity="${night}">
    <rect x="${f(-bodyW / 2)}" y="${f(bodyTop)}" width="${f(bodyW)}" height="${f(bodyH)}" rx="${f(bodyW / 2)}" fill="${cloth}" stroke="${k.ink}" stroke-width="2.6"/>
    <rect x="${f(-bodyW * 0.22)}" y="${f(bodyTop + 3)}" width="${f(bodyW * 0.28)}" height="${f(Math.min(5, bodyH * 0.16))}" rx="2" fill="${k.paper}" opacity="0.4"/>
    <circle cx="0" cy="${f(headY)}" r="${f(headR * 0.94)}" fill="${SKIN}" stroke="${k.ink}" stroke-width="2.6"/>
    <circle cx="${f(-headR * 0.32)}" cy="${f(headY + headR * 0.06)}" r="${f(eye)}" fill="${k.ink}"/>
    <circle cx="${f(headR * 0.3)}" cy="${f(headY + headR * 0.06)}" r="${f(eye)}" fill="${k.ink}"/>
    <circle cx="${f(-headR * 0.38)}" cy="${f(headY - headR * 0.02)}" r="${f(eye * 0.38)}" fill="${k.paper}"/>
    <circle cx="${f(headR * 0.24)}" cy="${f(headY - headR * 0.02)}" r="${f(eye * 0.38)}" fill="${k.paper}"/>
    <path d="M${f(-headR * 0.26)} ${f(headY + headR * 0.4)} Q0 ${f(headY + headR * 0.62)} ${f(headR * 0.28)} ${f(headY + headR * 0.4)}" fill="none" stroke="${k.ink}" stroke-width="${f(Math.max(1.4, headR * 0.12))}" stroke-linecap="round"/>
    <ellipse cx="${f(-headR * 0.58)}" cy="${f(headY + headR * 0.28)}" rx="${f(headR * 0.16)}" ry="${f(headR * 0.09)}" fill="${k.clay}" opacity="0.5"/>
    <ellipse cx="${f(headR * 0.58)}" cy="${f(headY + headR * 0.28)}" rx="${f(headR * 0.16)}" ry="${f(headR * 0.09)}" fill="${k.clay}" opacity="0.5"/>
  </g>`;
}

/** How far the old seat math lowered a sitter. The pegs rest on the seat themselves. */
export function seatDrop(who, seatY) {
  const grown = Boolean(CAST[who]?.grownUp);
  return seatY - 3 - (grown ? -9 : -1);
}

function dollBox(who) {
  const grown = Boolean(CAST[who]?.grownUp);
  // Wide enough that the peg's head matches the old toy heads, feet still at y = 30.
  const w = grown ? 76 : 64;
  const h = Math.round((w * 210) / 160);
  return { grown, w, h };
}

function hat(k, headY, headR, badges) {
  const brim = headY - headR * 0.42;
  const crown = headY - headR * 1.05;
  const dots = Array.from({ length: Math.min(badges || 0, 6) }, (_, i) => {
    const x = -headR * 0.55 + i * (headR * 0.28);
    return `<circle cx="${f(x)}" cy="${f(brim - headR * 0.22)}" r="${f(Math.max(1.3, headR * 0.09))}" fill="${k.ochre}"/>`;
  }).join('');
  return `<ellipse cx="0" cy="${f(brim)}" rx="${f(headR * 1.35)}" ry="${f(headR * 0.34)}" fill="${k.oak}" stroke="${k.ink}" stroke-width="2.4"/>
    <path d="M${f(-headR * 0.72)} ${f(brim - 1)} V${f(crown)} Q0 ${f(crown - headR * 0.45)} ${f(headR * 0.72)} ${f(crown)} V${f(brim - 1)} Z" fill="${k.oak}" stroke="${k.ink}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M${f(-headR * 0.7)} ${f(brim - headR * 0.28)} H${f(headR * 0.7)}" stroke="${k.ink}" stroke-width="${f(Math.max(2, headR * 0.14))}" stroke-linecap="round"/>
    <path d="M${f(-headR * 0.4)} ${f(crown + 2)} H${f(headR * 0.15)}" stroke="#fff" stroke-width="1.4" opacity="0.35" stroke-linecap="round"/>
    ${dots}`;
}

function rosette(k, x, y) {
  return `<g transform="translate(${f(x)} ${f(y)})"><path d="M-2.2 1.6 L-4.2 8 L-1 6.4 L0 9 Z M2.2 1.6 L4.2 8 L1 6.4 L0 9 Z" fill="${k.sky}" stroke="${k.ink}" stroke-width="1.3" stroke-linejoin="round"/><circle r="4.2" fill="${k.sky}" stroke="${k.ink}" stroke-width="1.6"/><circle r="1.7" fill="${k.paper}"/></g>`;
}

function seedSack(k, x, y) {
  return `<g transform="translate(${f(x)} ${f(y)})"><path d="M-7 -8 H7 L8.5 9 Q0 12 -8.5 9 Z" fill="${k.birch}" stroke="${k.ink}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-6.5 -8 Q0 -13 6.5 -8" fill="none" stroke="${k.ink}" stroke-width="2"/><ellipse cx="-2" cy="1" rx="1.7" ry="2.6" fill="${k.sage}"/><ellipse cx="2.4" cy="2.4" rx="1.7" ry="2.6" fill="${k.sage}"/><path d="M-4 -4 H3" stroke="#fff" stroke-width="1.2" opacity="0.4" stroke-linecap="round"/></g>`;
}

function waveArm(k, headY) {
  const y = headY + 16;
  return `<path d="M16 ${f(y)} Q24 ${f(y - 8)} 22 ${f(y - 20)}" fill="none" stroke="${k.ink}" stroke-width="7" stroke-linecap="round"/>
    <path d="M16 ${f(y)} Q24 ${f(y - 8)} 22 ${f(y - 20)}" fill="none" stroke="${k.clay}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="22" cy="${f(y - 22)}" r="3.4" fill="${SKIN}" stroke="${k.ink}" stroke-width="1.5"/>`;
}

/** Boots and hands in front of a seat. The doll itself sits in the upper layer. */
function lap(k, who) {
  const grown = Boolean(CAST[who]?.grownUp);
  const y = grown ? 12 : 14;
  return `<g data-who="${who}"><g data-lap="1">
    <path d="M${f(-9)} ${f(y)} h7 v${grown ? 10 : 8} h-8 z M${f(2)} ${f(y)} h7 v${grown ? 10 : 8} h-8 z" fill="${k.ink}"/>
    <path d="M${f(-8)} ${f(y + 1)} h4" stroke="${k.oak}" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="-6" cy="${f(y - 1)}" r="3.3" fill="${SKIN}" stroke="${k.ink}" stroke-width="1.5"/>
    <circle cx="6" cy="${f(y - 1)}" r="3.3" fill="${SKIN}" stroke="${k.ink}" stroke-width="1.5"/>
  </g></g>`;
}

/**
 * One cast member as a peg doll, feet at `foot`.
 * `hat` paints Audrey's ranch hat over the shared portrait.
 */
function peg(who, k, o = {}) {
  const cast = CAST[who] || CAST.audrey;
  const { w, h } = dollBox(cast.id);
  const foot = o.foot ?? 30;
  const x = -w / 2;
  const y = foot - h;
  const id = `grit-${cast.id}-${dollN += 1}`;
  const svg = portrait(cast.id, { id, label: cast.name });
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const headCy = cast.grownUp ? 58 : 70;
  const headR0 = cast.grownUp ? 24 : 28;
  const headY = y + (headCy / 210) * h;
  const headR = (headR0 / 160) * w;
  const extras = [];
  if (o.hat) extras.push(hat(k, headY, headR, o.badges));
  if (o.ribbon) extras.push(rosette(k, -headR * 0.15, headY + headR * 1.15));
  if (o.hold === 'seeds') extras.push(seedSack(k, w * 0.34, foot - 16));
  if (o.wave) extras.push(waveArm(k, headY));
  return `<g data-who="${cast.id}"><svg class="tg-peg" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" viewBox="0 0 160 210" overflow="visible">${inner}</svg>${readableDoll(k, cast.id, headY, headR, foot)}${extras.join('')}</g>`;
}

/** Audrey, the rancher. Her hat is on unless `{ hat: false }`. */
export function audreyToy(k, o = {}) {
  if (o.pose === 'sit' && o.layer === 'lower') return lap(k, 'audrey');
  const foot = o.pose === 'sit' ? 11 : 30;
  return peg('audrey', k, { ...o, hat: o.hat ?? true, foot });
}

/** Anyone else in the cast, by id. */
export function personToy(k, o = {}) {
  const who = o.who || 'mommy';
  if (o.pose === 'sit' && o.layer === 'lower') return lap(k, who);
  const foot = o.pose === 'sit' ? 11 : 30;
  return peg(who, k, { ...o, hat: false, foot });
}
