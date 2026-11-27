
// main.js - simple helpers for static frontend
const apiBase = "/api"; // when served with backend proxied, backend serves /api
function setToken(token){ localStorage.setItem("sq_token", token); }
function getToken(){ return localStorage.getItem("sq_token"); }
function logout(){ localStorage.removeItem("sq_token"); alert("Logged out"); window.location.href="/"; }

// Simple fetch wrapper
async function api(path, method="GET", body){
  const headers = { 'Content-Type':'application/json' };
  const token = getToken();
  if(token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(apiBase + path, { method, headers, body: body?JSON.stringify(body):undefined });
  if(res.status === 401){ alert("Please login"); return null; }
  return res.json();
}
