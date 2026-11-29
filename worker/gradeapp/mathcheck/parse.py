"""Parse handwritten-math LaTeX with SymPy (lark backend). Split units from numbers."""
from __future__ import annotations

import re
from math import gcd, isqrt

import sympy
from sympy.parsing.latex import parse_latex


class MathParseError(ValueError):
    """The LaTeX could not be parsed as a math expression."""


# --- units ------------------------------------------------------------------

_WRAP = re.compile(r"\\(?:text|textrm|mathrm|mbox|operatorname)\s*\{([^{}]*)\}")
_SPACING = re.compile(r"\\[,;:! ]|\\quad|\\qquad|~")
_DEGREE = re.compile(r"\^\s*\{?\s*\\circ\s*\}?\s*([CF])?")
# A unit written in a text box starts here (after optional space).
_UNIT_START = re.compile(
    r"(?:\\[,;:! ]|\s)*(?:\\(?:text|textrm|mathrm|mbox)\s*\{|\^\s*\{?\s*\\circ)"
)
_PLAIN_UNIT = re.compile(
    r"^(?P<num>.*?[\d}])(?:\s|\\[,;: ])+(?P<unit>[A-Za-z]+(?:\^\{?-?\d+\}?)?"
    r"(?:\s*[/*]\s*[A-Za-z]+(?:\^\{?-?\d+\}?)?)*)\s*$"
)
_GREEK_UNITS = {r"\Omega": "ohm", r"\mu": "u", r"\%": "percent"}


def _braced(s: str, start: int) -> tuple[str, int] | None:
    """Return the text of the {...} group that opens at `start`, and the end index."""
    if start >= len(s) or s[start] != "{":
        return None
    depth = 0
    for i in range(start, len(s)):
        if s[i] == "{":
            depth += 1
        elif s[i] == "}":
            depth -= 1
            if depth == 0:
                return s[start + 1 : i], i + 1
    return None


def normalise_unit(text: str) -> str:
    """Turn a LaTeX unit into plain text such as `m/s`, `cm^2` or `degC`."""
    u = text.strip()
    u = _WRAP.sub(lambda m: m.group(1), u)
    u = _DEGREE.sub(lambda m: "deg" + m.group(1) if m.group(1) else "degree", u)
    # \frac{a}{b} -> (a)/(b)
    while r"\frac" in u:
        i = u.index(r"\frac")
        a = _braced(u, i + 5)
        b = _braced(u, a[1]) if a else None
        if not a or not b:
            break
        u = u[:i] + f"({a[0]})/({b[0]})" + u[b[1] :]
    for k, v in _GREEK_UNITS.items():
        u = u.replace(k, v)
    u = u.replace(r"\cdot", "*").replace(r"\times", "*")
    u = _SPACING.sub("", u)
    u = re.sub(r"\^\{([^{}]*)\}", r"^\1", u)
    u = u.replace("{", "").replace("}", "").replace("\\", "")
    u = re.sub(r"\s+", "", u)
    return u


def split_unit(latex: str) -> tuple[str, str | None]:
    """Split `latex` into (number part, unit text or None)."""
    s = latex.strip().replace("$", "")
    m = _UNIT_START.search(s)
    if m and s[: m.start()].strip():
        num = s[: m.start()].strip()
        unit = normalise_unit(s[m.start() :])
        return _clean_num(num), (unit or None)
    # Plain trailing unit, such as `12 m` or `5 m/s`. Only when the unit is known.
    p = _PLAIN_UNIT.match(s)
    if p and not re.search(r"[A-Za-z]", re.sub(r"\\[A-Za-z]+", "", p.group("num"))):
        from gradeapp.mathcheck.compare import unit_is_known  # local: avoid import cycle

        unit = normalise_unit(p.group("unit"))
        if unit_is_known(unit):
            return _clean_num(p.group("num")), unit
    return _clean_num(s), None


def _clean_num(num: str) -> str:
    num = num.strip()
    while True:
        new = re.sub(r"(?:\\[,;: !]|\s)+$", "", num)
        if new == num:
            return num
        num = new


# --- number text ------------------------------------------------------------

_PI = r"\varrho"  # a symbol the lark backend accepts; swapped for pi after parsing


def normalise_latex(latex: str) -> str:
    s = latex.strip().replace("$", "").replace("\u2212", "-")
    s = re.sub(r"(?<=\d)\{,\}(?=\d)", ".", s)
    s = re.sub(r"\\[dt]frac", r"\\frac", s)
    s = _SPACING.sub(" ", s)
    s = s.replace(r"\left", "").replace(r"\right", "")
    s = re.sub(r"\\pi(?![A-Za-z])", lambda _m: _PI + " ", s)
    s = re.sub(r"^\s*[A-Za-z](?:_\{?\w+\}?)?\s*=\s*(?=[^=]+$)", "", s)
    return s.strip()


def _plain_symbols(expr: sympy.Basic, pi_used: bool) -> sympy.Basic:
    """The lark backend builds some symbols from tokens. Rebuild them as plain symbols."""
    swap = {}
    for sym in expr.free_symbols:
        name = str(sym.name)
        swap[sym] = sympy.pi if (pi_used and name == "rho") else sympy.Symbol(name)
    return expr.xreplace(swap)


_BIG_INT = re.compile(r"\d{16,}")
_MIXED = re.compile(r"(?<![\w^.{}_\\])(\d+)\s*(\\frac\s*\{\d+\}\s*\{\d+\})")
_TOKEN = re.compile(r"\d+|[A-Za-z]|\\[A-Za-z]+")
_INT_FRACTION = re.compile(r"^-?\s*(?:\\frac\s*\{\s*(\d+)\s*\}\s*\{\s*(\d+)\s*\}|(\d+)\s*/\s*(\d+))$")
_MAX_CARETS = 3
_MAX_EXPONENT = 100


def _exponent_group(s: str, i: int) -> str:
    """Text of the exponent after the `^` at index i (braced group or one token)."""
    j = i + 1
    while j < len(s) and s[j] == " ":
        j += 1
    if j < len(s) and s[j] == "{":
        grp = _braced(s, j)
        if grp is None:
            raise MathParseError("unbalanced braces")
        return grp[0]
    m = re.compile(r"-?(?:\d+|[A-Za-z]|\\[A-Za-z]+)").match(s, j)
    return m.group(0) if m else ""


def _check_exponent(exp: str) -> None:
    exp = exp.strip()
    if "^" in exp:
        raise MathParseError("power inside an exponent")
    frac = _INT_FRACTION.match(exp)
    if frac:
        nums = [int(g) for g in frac.groups() if g is not None]
        if any(n > _MAX_EXPONENT for n in nums):
            raise MathParseError("exponent is too large")
        return
    ints = re.findall(r"\d+", exp)
    if len(ints) > 1 or any(int(n) > _MAX_EXPONENT for n in ints):
        raise MathParseError("exponent is too complex or too large")
    if len(_TOKEN.findall(exp)) > 3:
        raise MathParseError("exponent is too long")


def _check_size(s: str) -> None:
    """Reject input that would make SymPy slow or huge. High-school answers never need it."""
    if _BIG_INT.search(s):
        raise MathParseError("number is too large")
    if "!" in s or r"\binom" in s:
        raise MathParseError("factorial and binomial are not supported")
    if s.count("^") > _MAX_CARETS:
        raise MathParseError("too many powers")
    for i, c in enumerate(s):
        if c == "^":
            _check_exponent(_exponent_group(s, i))
    # A power of a group that holds a power, such as (9^{100})^{100}, grows too fast.
    pairs = {")": "(", "}": "{"}
    stack: list[tuple[str, int]] = []
    for i, c in enumerate(s):
        if c in "({":
            stack.append((c, i))
        elif c in pairs and stack and stack[-1][0] == pairs[c]:
            _o, start = stack.pop()
            if "^" in s[start:i] and s[i + 1 : i + 3].lstrip().startswith("^"):
                raise MathParseError("power of a power")
            if "^" in s[start:i] and s[i + 1 :].lstrip().startswith("^"):
                raise MathParseError("power of a power")


def parse_math(latex: str) -> sympy.Expr:
    """Parse LaTeX to a SymPy expression. Raise MathParseError when it cannot."""
    s = normalise_latex(latex)
    if not s:
        raise MathParseError("empty expression")
    _check_size(s)
    s = _MIXED.sub(r"(\1+\2)", s)  # 2\frac{1}{2} is a mixed number
    try:
        expr = parse_latex(s, backend="lark")
    except Exception as exc:  # lark and sympy raise many error types
        raise MathParseError(f"cannot parse {latex!r}: {type(exc).__name__}") from exc
    if not isinstance(expr, sympy.Expr):
        raise MathParseError(f"not an expression: {latex!r}")
    for num in expr.atoms(sympy.Number):
        parts = (num.p, num.q) if isinstance(num, sympy.Rational) else ()
        if any(len(str(abs(int(x)))) > 30 for x in parts):
            raise MathParseError("number is too large")
    if expr.has(sympy.zoo, sympy.oo, -sympy.oo, sympy.nan, sympy.I):
        raise MathParseError(f"not a finite real value: {latex!r}")
    return _plain_symbols(expr, _PI in s)


# --- written form -----------------------------------------------------------

_NUM = r"(?:\d+(?:\.\d+)?|F)"
_OP = r"(?:[+\-*/]|\\cdot|\\times)"
_NO_LEFT = r"(?<![\w^.{}_\\])"
_NO_RIGHT = r"(?![\w.^\\{(])"
_NUM_OP_NUM = re.compile(f"{_NO_LEFT}{_NUM}\\s*{_OP}\\s*{_NUM}{_NO_RIGHT}")
_NUM_POW_NUM = re.compile(f"{_NO_LEFT}{_NUM}\\^\\{{?{_NUM}\\}}?{_NO_RIGHT}")
_SCI = re.compile(r"\s*(?:\\cdot|\\times)\s*10\s*\^\s*\{?\s*[+-]?\d+\s*\}?\s*$")
_INT = re.compile(r"^-?\d+$")
_NUMERIC = re.compile(r"^-?\d+(?:\.\d+)?$")


def _fractions_ok(s: str) -> tuple[bool, str]:
    """Check every \\frac. Return (ok, text with each numeric fraction replaced by F)."""
    while True:
        i = s.rfind(r"\frac")  # last one: inner fractions go first
        if i < 0:
            return True, s
        a = _braced(s, i + 5)
        b = _braced(s, a[1]) if a else None
        if not a or not b:
            return False, s
        num, den = a[0].strip(), b[0].strip()
        if r"\frac" in num or r"\frac" in den or "F" == num or "F" == den:
            return False, s
        repl = "S"
        if _NUMERIC.match(num) and _NUMERIC.match(den):
            if not (_INT.match(num) and _INT.match(den)):
                return False, s
            n, d = abs(int(num)), abs(int(den))
            if d in (0, 1) or gcd(n, d) > 1 or int(den) < 0:
                return False, s
            repl = "F"
        s = s[:i] + repl + s[b[1] :]


_SLASH = re.compile(r"(?<![\w.^/\\])(\d+)\s*/\s*(\d+)(?![\w.^/\\{(])")


def _slashes_ok(s: str) -> bool:
    """A slash fraction of two integers is a fraction. It is simple when gcd is 1."""
    for m in _SLASH.finditer(s):
        n, d = int(m.group(1)), int(m.group(2))
        if d in (0, 1) or gcd(n, d) > 1:
            return False
    return True


def _roots_ok(s: str) -> bool:
    for m in re.finditer(r"\\sqrt\s*\{\s*(\d+)\s*\}", s):
        n = int(m.group(1))
        k = 2
        while k * k <= n:
            if n % (k * k) == 0:
                return False
            k += 1
        if isqrt(n) ** 2 == n:
            return False
    return True


def is_simplified_form(latex: str) -> bool:
    """Is the answer written in simplest form? Judged from the written text, not the value."""
    s = normalise_latex(latex)
    s = _SCI.sub("", s)
    ok, s = _fractions_ok(s)
    if not ok or not _roots_ok(s) or not _slashes_ok(s):
        return False
    s = _SLASH.sub("F", s)
    return not (_NUM_OP_NUM.search(s) or _NUM_POW_NUM.search(s))


_DECIMAL = re.compile(r"\d+\.\d*|(?<!\d)\.\d+")


def has_decimal(latex: str) -> bool:
    return bool(_DECIMAL.search(normalise_latex(latex)))


_LITERAL = re.compile(
    r"^([+-]?)\s*(\d*)(?:\.(\d*))?\s*(?:(?:\\cdot|\\times)\s*10\s*\^\s*\{?\s*([+-]?\d+)\s*\}?)?$"
)


def written_digits(latex: str) -> tuple[int | None, int | None]:
    """Return (decimals, sig_figs) of a plain number as written, else (None, None)."""
    s = normalise_latex(latex)
    m = _LITERAL.match(s)
    if not m:
        return None, None
    _sign, whole, frac, exp = m.groups()
    if not whole and not frac:
        return None, None
    frac = frac or ""
    has_point = "." in s
    digits = whole + frac
    decimals = len(frac)
    if exp is not None:
        decimals = max(0, decimals - int(exp))
    stripped = digits.lstrip("0")
    if not has_point:
        stripped = stripped.rstrip("0")
    return decimals, max(1, len(stripped))
