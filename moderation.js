'use strict';

// Lightweight, dependency-free content moderation for user-written text
// (custom questions, options, names, short answers).
//
// This is a first line of defence, not a complete solution. Extend BLOCKED with a
// maintained word list when you deploy, and keep output escaping (the frontend only
// ever uses textContent) as the real XSS protection.

const BLOCKED = [
  'porn', 'nude', 'nudes', 'sexting', 'sex tape',
  'fuck', 'fucking', 'cunt', 'whore', 'slut', 'pussy', 'cock',
  'rape', 'rapist', 'kys', 'kill yourself', 'kill urself',
  'suicide', 'self harm',
];

const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i' };

const collapse = (s) => s.replace(/(.)\1+/g, '$1');

function normalize(text) {
  const lowered = String(text).toLowerCase().replace(/[01345 7@$!]/g, (c) => (c === ' ' ? ' ' : LEET[c] || c));
  return lowered.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

const BLOCKED_NORM = BLOCKED.map((t) => ' ' + collapse(normalize(t)) + ' ');

// "f u c k" or "f.u.c.k" -> "fuck": join runs of single-letter tokens before matching.
function joinSpelledOut(norm) {
  const out = [];
  let run = '';
  for (const tok of norm.split(' ')) {
    if (tok.length === 1) { run += tok; continue; }
    if (run) { out.push(run); run = ''; }
    out.push(tok);
  }
  if (run) out.push(run);
  return out.join(' ');
}

function isBlocked(text) {
  const norm = normalize(text);
  const padded = ' ' + collapse(joinSpelledOut(norm)) + ' ';
  return BLOCKED_NORM.some((term) => padded.includes(term));
}

const URL_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|in|co|me|ly|gg|xyz|app|ru|info)\b)/i;
const EMAIL_RE = /\S+@\S+\.\S+/;

// Strip control + invisible/bidi characters and collapse whitespace.
function cleanText(value) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[​-‏‪-‮⁦-⁩﻿]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Returns an error message (string) or null when the text is fine.
function checkText(text, { max = 140, min = 1, label = 'Text' } = {}) {
  if (!text || text.length < min) return `${label} is too short.`;
  if (text.length > max) return `${label} is too long (max ${max} characters).`;
  if (URL_RE.test(text)) return `${label} can't contain links.`;
  if (EMAIL_RE.test(text)) return `${label} can't contain email addresses.`;
  if (text.replace(/\D/g, '').length >= 10) return `${label} can't contain phone numbers or long numbers.`;
  if (/(.)\1{5,}/.test(text)) return `${label} looks like spam.`;
  if (isBlocked(text)) return `${label} has words that aren't allowed here. Keep it kind and playful.`;
  return null;
}

module.exports = { cleanText, checkText, isBlocked };
