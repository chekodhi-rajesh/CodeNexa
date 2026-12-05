# CodeNexa Function Library: all 139 entries

Generated from src/data/functions.js. Every example and output was run in real Python 3.12.

## Type Conversion (10)

| Name | Syntax | Level |
|---|---|---|
| int() | `int(x, base=10)` | Beginner |
| float() | `float(x)` | Beginner |
| str() | `str(object)` | Beginner |
| bool() | `bool(x)` | Beginner |
| list() | `list(iterable)` | Beginner |
| tuple() | `tuple(iterable)` | Beginner |
| set() | `set(iterable)` | Beginner |
| dict() | `dict(pairs)` | Intermediate |
| frozenset() | `frozenset(iterable)` | Advanced |
| complex() | `complex(real, imag)` | Advanced |

## Mathematical Functions (12)

| Name | Syntax | Level |
|---|---|---|
| abs() | `abs(x)` | Beginner |
| round() | `round(number, digits)` | Beginner |
| pow() | `pow(base, exp, mod=None)` | Intermediate |
| divmod() | `divmod(a, b)` | Intermediate |
| sum() | `sum(iterable, start=0)` | Beginner |
| min() | `min(a, b, ...) or min(iterable)` | Beginner |
| max() | `max(a, b, ...) or max(iterable)` | Beginner |
| bin() | `bin(x)` | Intermediate |
| hex() | `hex(x)` | Intermediate |
| oct() | `oct(x)` | Intermediate |
| float.is_integer() | `x.is_integer()` | Intermediate |
| int.bit_length() | `x.bit_length()` | Advanced |

## String Methods (34)

| Name | Syntax | Level |
|---|---|---|
| str.upper() | `text.upper()` | Beginner |
| str.lower() | `text.lower()` | Beginner |
| str.capitalize() | `text.capitalize()` | Beginner |
| str.title() | `text.title()` | Beginner |
| str.swapcase() | `text.swapcase()` | Intermediate |
| str.casefold() | `text.casefold()` | Advanced |
| str.strip() | `text.strip(chars=None)` | Beginner |
| str.lstrip() | `text.lstrip(chars=None)` | Beginner |
| str.rstrip() | `text.rstrip(chars=None)` | Beginner |
| str.split() | `text.split(sep=None)` | Beginner |
| str.rsplit() | `text.rsplit(sep, maxsplit)` | Intermediate |
| str.splitlines() | `text.splitlines()` | Intermediate |
| str.join() | `separator.join(iterable)` | Beginner |
| str.replace() | `text.replace(old, new)` | Beginner |
| str.find() | `text.find(sub)` | Beginner |
| str.rfind() | `text.rfind(sub)` | Intermediate |
| str.index() | `text.index(sub)` | Intermediate |
| str.count() | `text.count(sub)` | Beginner |
| str.startswith() | `text.startswith(prefix)` | Beginner |
| str.endswith() | `text.endswith(suffix)` | Beginner |
| str.isdigit() | `text.isdigit()` | Beginner |
| str.isalpha() | `text.isalpha()` | Beginner |
| str.isalnum() | `text.isalnum()` | Beginner |
| str.isspace() | `text.isspace()` | Intermediate |
| str.isupper() | `text.isupper()` | Beginner |
| str.islower() | `text.islower()` | Beginner |
| str.zfill() | `text.zfill(width)` | Intermediate |
| str.center() | `text.center(width, fill)` | Intermediate |
| str.ljust() | `text.ljust(width, fill)` | Intermediate |
| str.rjust() | `text.rjust(width, fill)` | Intermediate |
| str.partition() | `text.partition(sep)` | Intermediate |
| str.format() | `text.format(...)` | Beginner |
| str.removeprefix() | `text.removeprefix(prefix)` | Advanced |
| str.removesuffix() | `text.removesuffix(suffix)` | Advanced |

## List Methods (9)

| Name | Syntax | Level |
|---|---|---|
| list.append() | `items.append(x)` | Beginner |
| list.extend() | `items.extend(iterable)` | Beginner |
| list.insert() | `items.insert(index, x)` | Beginner |
| list.remove() | `items.remove(x)` | Beginner |
| list.pop() | `items.pop(index=-1)` | Beginner |
| list.clear() | `items.clear()` | Beginner |
| list.index() | `items.index(x)` | Beginner |
| list.count() | `items.count(x)` | Beginner |
| list.copy() | `items.copy()` | Intermediate |

## Tuple Operations (2)

| Name | Syntax | Level |
|---|---|---|
| tuple.count() | `t.count(x)` | Beginner |
| tuple.index() | `t.index(x)` | Beginner |

## Set Methods (13)

| Name | Syntax | Level |
|---|---|---|
| set.add() | `s.add(x)` | Beginner |
| set.remove() | `s.remove(x)` | Beginner |
| set.discard() | `s.discard(x)` | Intermediate |
| set.pop() | `s.pop()` | Intermediate |
| set.clear() | `s.clear()` | Beginner |
| set.union() | `a.union(b)` | Beginner |
| set.intersection() | `a.intersection(b)` | Beginner |
| set.difference() | `a.difference(b)` | Beginner |
| set.symmetric_difference() | `a.symmetric_difference(b)` | Intermediate |
| set.update() | `s.update(iterable)` | Intermediate |
| set.issubset() | `a.issubset(b)` | Intermediate |
| set.issuperset() | `a.issuperset(b)` | Intermediate |
| set.isdisjoint() | `a.isdisjoint(b)` | Intermediate |

## Dictionary Methods (11)

| Name | Syntax | Level |
|---|---|---|
| dict.get() | `d.get(key, default=None)` | Beginner |
| dict.keys() | `d.keys()` | Beginner |
| dict.values() | `d.values()` | Beginner |
| dict.items() | `d.items()` | Beginner |
| dict.pop() | `d.pop(key, default)` | Beginner |
| dict.popitem() | `d.popitem()` | Intermediate |
| dict.update() | `d.update(other)` | Beginner |
| dict.setdefault() | `d.setdefault(key, default)` | Advanced |
| dict.clear() | `d.clear()` | Beginner |
| dict.copy() | `d.copy()` | Intermediate |
| dict.fromkeys() | `dict.fromkeys(keys, value=None)` | Intermediate |

## Iteration Functions (9)

| Name | Syntax | Level |
|---|---|---|
| range() | `range(stop) or range(start, stop, step)` | Beginner |
| enumerate() | `enumerate(iterable, start=0)` | Beginner |
| zip() | `zip(a, b, ...)` | Intermediate |
| map() | `map(function, iterable)` | Intermediate |
| filter() | `filter(function, iterable)` | Intermediate |
| iter() | `iter(iterable)` | Intermediate |
| next() | `next(iterator, default)` | Intermediate |
| len() | `len(object)` | Beginner |
| slice() | `slice(start, stop, step)` | Advanced |

## Sorting Functions (4)

| Name | Syntax | Level |
|---|---|---|
| sorted() | `sorted(iterable, key=None, reverse=False)` | Intermediate |
| list.sort() | `items.sort(key=None, reverse=False)` | Beginner |
| list.reverse() | `items.reverse()` | Beginner |
| reversed() | `reversed(sequence)` | Intermediate |

## Character and ASCII Functions (6)

| Name | Syntax | Level |
|---|---|---|
| ord() | `ord(char)` | Intermediate |
| chr() | `chr(code)` | Intermediate |
| ascii() | `ascii(object)` | Advanced |
| str.isascii() | `text.isascii()` | Advanced |
| str.encode() | `text.encode(encoding="utf-8")` | Intermediate |
| bytes.decode() | `data.decode(encoding="utf-8")` | Advanced |

## Input and Output (3)

| Name | Syntax | Level |
|---|---|---|
| print() | `print(*values, sep=" ", end="\n")` | Beginner |
| input() | `input(prompt)` | Beginner |
| format() | `format(value, spec)` | Intermediate |

## Object and Attribute Functions (11)

| Name | Syntax | Level |
|---|---|---|
| type() | `type(object)` | Beginner |
| id() | `id(object)` | Intermediate |
| hasattr() | `hasattr(obj, "name")` | Intermediate |
| getattr() | `getattr(obj, "name", default)` | Intermediate |
| setattr() | `setattr(obj, "name", value)` | Intermediate |
| delattr() | `delattr(obj, "name")` | Advanced |
| dir() | `dir(object)` | Intermediate |
| vars() | `vars(object)` | Advanced |
| hash() | `hash(object)` | Advanced |
| super() | `super()` | Advanced |
| property() | `@property` | Advanced |

## Boolean and Comparison Functions (5)

| Name | Syntax | Level |
|---|---|---|
| any() | `any(iterable)` | Beginner |
| all() | `all(iterable)` | Beginner |
| callable() | `callable(object)` | Intermediate |
| isinstance() | `isinstance(object, type)` | Intermediate |
| issubclass() | `issubclass(Class, Parent)` | Advanced |

## File and Representation Utilities (10)

| Name | Syntax | Level |
|---|---|---|
| open() | `open(file, mode="r")` | Beginner |
| file.read() | `f.read(size=-1)` | Beginner |
| file.readline() | `f.readline()` | Intermediate |
| file.readlines() | `f.readlines()` | Intermediate |
| file.write() | `f.write(text)` | Beginner |
| file.writelines() | `f.writelines(lines)` | Intermediate |
| file.close() | `f.close()` | Beginner |
| file.seek() | `f.seek(position)` | Advanced |
| repr() | `repr(object)` | Intermediate |
| eval() | `eval(expression)` | Advanced |
