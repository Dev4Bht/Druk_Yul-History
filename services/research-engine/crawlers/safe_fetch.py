"""Safe, polite fetcher. ALL network access in the research engine goes through here.

Guards: https/http only, host allow-list, DNS-resolved IP must be public (SSRF),
robots.txt honoured, per-host rate limit, size cap, content-type allow-list,
redirects re-validated. Fetched bytes are DATA ONLY and are never executed/interpreted as instructions.
"""
from __future__ import annotations
import ipaddress, socket, time, urllib.request, urllib.robotparser, urllib.parse
from dataclasses import dataclass, field

USER_AGENT = "DrukYulResearchBot/0.1 (https://github.com/Dev4Bht/Druk_Yul-History; heritage research, low-rate, respects robots.txt)"
ALLOWED_TYPES = ("text/html", "application/pdf", "text/plain", "application/json", "application/xml", "text/xml")


class FetchRefused(Exception):
    pass


def is_public_ip(ip: str) -> bool:
    a = ipaddress.ip_address(ip)
    return not (a.is_private or a.is_loopback or a.is_link_local or a.is_multicast or a.is_reserved or a.is_unspecified)


def validate_url(url: str, allow_hosts: set[str], resolver=socket.getaddrinfo) -> str:
    p = urllib.parse.urlsplit(url)
    if p.scheme not in ("http", "https"):
        raise FetchRefused(f"scheme not allowed: {p.scheme}")
    if p.username or p.password:
        raise FetchRefused("credentials in URL not allowed")
    host = (p.hostname or "").lower()
    if host not in allow_hosts:
        raise FetchRefused(f"host not in allow-list: {host}")
    try:
        infos = resolver(host, p.port or (443 if p.scheme == "https" else 80))
    except OSError as e:
        raise FetchRefused(f"dns failure: {e}")
    for info in infos:
        if not is_public_ip(info[4][0]):
            raise FetchRefused(f"host resolves to non-public address: {info[4][0]}")
    return url


@dataclass
class SafeFetcher:
    allow_hosts: set[str]
    min_interval: float = 2.0
    max_bytes: int = 20_000_000
    timeout: float = 20.0
    _last: dict[str, float] = field(default_factory=dict)
    _robots: dict[str, urllib.robotparser.RobotFileParser] = field(default_factory=dict)
    resolver: object = socket.getaddrinfo
    opener: object = None  # injectable for tests
    # Explicit, auditable exceptions: {host: (path prefixes)}. ONLY for endpoints whose operator publishes a policy that permits
    # programmatic access despite a generic robots.txt Disallow (e.g. Wikimedia API etiquette). Authorised by the project owner
    # 2026-11-30 for commons.wikimedia.org /w/api.php only. Every use is logged to `exempt_log`.
    robots_exempt: dict = field(default_factory=dict)
    exempt_log: list = field(default_factory=list)
    extra_types: tuple = ()

    def _robots_for(self, url: str):
        p = urllib.parse.urlsplit(url)
        base = f"{p.scheme}://{p.netloc}"
        if base not in self._robots:
            rp = urllib.robotparser.RobotFileParser()
            try:
                body = self._raw(base + "/robots.txt", check_robots=False)[0].decode("utf-8", "replace")
                rp.parse(body.splitlines())
            except Exception:
                rp.parse(["User-agent: *", "Disallow: /"])  # fail closed
            self._robots[base] = rp
        return self._robots[base]

    def _raw(self, url: str, check_robots: bool = True):
        validate_url(url, self.allow_hosts, self.resolver)
        p_ = urllib.parse.urlsplit(url)
        exempt = any(p_.path.startswith(pre) for pre in self.robots_exempt.get(p_.hostname or "", ()))
        if exempt:
            self.exempt_log.append(url)
        elif check_robots and not self._robots_for(url).can_fetch(USER_AGENT, url):
            raise FetchRefused(f"robots.txt disallows: {url}")
        host = urllib.parse.urlsplit(url).hostname
        wait = self._last.get(host, 0) + self.min_interval - time.monotonic()
        if wait > 0:
            time.sleep(wait)
        self._last[host] = time.monotonic()
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        open_ = self.opener or urllib.request.build_opener(_NoRedirect).open
        with open_(req, timeout=self.timeout) as r:
            ctype = (r.headers.get("Content-Type") or "").split(";")[0].strip().lower()
            if check_robots and ctype not in ALLOWED_TYPES + self.extra_types:
                raise FetchRefused(f"content-type not allowed: {ctype}")
            data = r.read(self.max_bytes + 1)
            if len(data) > self.max_bytes:
                raise FetchRefused("response too large")
            return data, ctype

    def fetch(self, url: str):
        return self._raw(url)


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    """Redirects are refused; callers must re-submit the new URL so it passes validation."""
    def redirect_request(self, *a, **k):
        raise FetchRefused("redirect refused; re-validate target explicitly")
