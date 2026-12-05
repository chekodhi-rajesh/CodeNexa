// Question bank for Days 34–40 (Advanced Python). Code strings use backticks where they contain quotes or backslashes.
import { E, M, D } from './helpers.js'
export const advanced = {
34: { easy: [
  E('What does this code show?', `try:\n    print(1 / 0)\nexcept ZeroDivisionError:\n    print("err")`, ['err', '0', '1', 'Error'], 0, 'Dividing by zero raises ZeroDivisionError, which the except block catches.'),
  E('What does this code show?', `try:\n    x = int("5")\nexcept ValueError:\n    x = 0\nprint(x)`, ['0', '5', '"5"', 'Error'], 1, 'int("5") works, so the except block is skipped.'),
  E('Which block always runs, whether or not an error happened?', '', ['finally', 'else', 'except', 'try'], 0, 'finally is for cleanup that must always happen.'),
  E('What does this code show?', `try:\n    int("a")\nexcept ValueError as e:\n    print(type(e).__name__)`, ['ValueError', 'TypeError', 'a', 'Error'], 0, '"a" is not a number, so int() raises ValueError.'),
  E('Which statement raises an error on purpose?', '', ['raise', 'throw', 'error', 'except'], 0, 'Python uses raise.'),
  E('When does the else block of a try statement run?', '', ['Only when no exception was raised in try', 'Always', 'Only when an error occurs', 'Never'], 0, 'else runs when try finishes cleanly without errors.')],
  medium: [
  M('Write the line that starts a block to catch a ZeroDivisionError.', '', ['except ZeroDivisionError:'], 'skip', 'Form: except ErrorName:'),
  M('Write a statement that raises a ValueError with the message bad.', '', ['raise ValueError("bad")'], 'skip', 'raise ErrorType(message).'),
  M('Write the line that starts a block that always runs at the end of a try statement.', '', ['finally:'], 'skip', 'finally: runs no matter what.'),
  M('Write the line that starts a block to catch a ValueError.', '', ['except ValueError:'], 'skip', 'Use except followed by the exception class.')],
  difficult: [
  D('Safe double', 'Read a line. Convert it to a whole number and print the number times 2. If it is not a whole number, print Invalid.', [['5', '10'], ['abc', 'Invalid'], ['-3', '-6'], ['2.5', 'Invalid']], 'try:\n    print(int(input()) * 2)\nexcept ValueError:\n    print("Invalid")'),
  D('Safe division', 'Read two integers a and b (one per line). Print a divided by b. If b is 0, print Cannot divide.', [['10\n2', '5.0'], ['1\n0', 'Cannot divide'], ['7\n2', '3.5']], 'a = int(input())\nb = int(input())\ntry:\n    print(a / b)\nexcept ZeroDivisionError:\n    print("Cannot divide")'),
  D('Safe list lookup', 'Read space-separated words and an index on the next line. Print the word at that index, or "Out of range" if IndexError happens.', [['a b c\n1', 'b'], ['a b\n5', 'Out of range']], 'words = input().split()\nidx = int(input())\ntry:\n    print(words[idx])\nexcept IndexError:\n    print("Out of range")')] },
35: { easy: [
  E('What does this code show?', `with open("a.txt", "w") as f:\n    f.write("hi")\nwith open("a.txt") as f:\n    print(f.read())`, ['hi', 'a.txt', 'w', 'Error'], 0, 'The first block writes hi and the second reads it back.'),
  E('Which mode opens a file for writing and erases the old content?', '', ['"w"', '"r"', '"a"', '"x"'], 0, '"w" starts with an empty file each time.'),
  E('Which mode adds to the end of a file?', '', ['"a"', '"w"', '"r"', '"b"'], 0, '"a" means append.'),
  E('What does this code show?', `with open("b.txt", "w") as f:\n    f.write("x\\ny")\nwith open("b.txt") as f:\n    print(len(f.readlines()))`, ['1', '2', '3', 'Error'], 1, 'The text has two lines separated by a newline.'),
  E('What happens when you run open("nofile.txt") and the file does not exist?', '', ['A FileNotFoundError', 'It creates the file', 'It returns None', 'Nothing'], 0, 'Reading a missing file is an error.'),
  E('Which mode is the default when calling open("data.txt")?', '', ['"r"', '"w"', '"a"', '"x"'], 0, 'Without a mode argument, open() opens for reading ("r").')],
  medium: [
  M('Write the first line of a with block that opens data.txt for reading as f.', '', ['with open("data.txt") as f:', 'with open("data.txt", "r") as f:'], 'skip', 'with open(name) as f:'),
  M('Write the first line of a with block that opens log.txt in append mode as f.', '', ['with open("log.txt", "a") as f:'], 'skip', 'Use mode "a".'),
  M('Given an open file f, write an expression that reads its whole content.', '', ['f.read()'], 'skip', 'read() returns the whole text.'),
  M('Write the first line of a with block that opens notes.txt for writing as f.', '', ['with open("notes.txt", "w") as f:'], 'skip', 'Use mode "w".')],
  difficult: [
  D('Write and count lines', 'Read an integer n, then n lines of text. Write the lines to a file named out.txt, read the file back and print how many lines it has.', [['2\na\nb', '2'], ['0', '0'], ['3\nx\ny\nz', '3']], `n = int(input())\nlines = [input() for _ in range(n)]\nwith open("out.txt", "w") as f:\n    f.write("\\n".join(lines))\nwith open("out.txt") as f:\n    print(len(f.read().splitlines()))`),
  D('Append and read', 'Read two words (one per line). Write the first to msg.txt with a newline, append the second with mode "a", then read and print the file stripped.', [['hi\nthere', 'hi\nthere'], ['one\ntwo', 'one\ntwo']], 'a, b = input(), input()\nwith open("msg.txt", "w") as f:\n    f.write(a + "\\n")\nwith open("msg.txt", "a") as f:\n    f.write(b + "\\n")\nwith open("msg.txt") as f:\n    print(f.read().strip())'),
  D('Uppercase file', 'Read a line of text, write it to upper.txt, read it back and print it in uppercase.', [['hello world', 'HELLO WORLD'], ['CodeNexa', 'CODENEXA']], 'with open("upper.txt", "w") as f:\n    f.write(input())\nwith open("upper.txt") as f:\n    print(f.read().upper())')] },
36: { easy: [
  E('What does this code show?', `import json\nprint(json.dumps({"a": 1}))`, [`{"a": 1}`, `{'a': 1}`, 'a: 1', 'Error'], 0, 'dumps() turns a dictionary into JSON text, which uses double quotes.'),
  E('What does this code show?', `import json\nprint(json.loads("[1, 2, 3]")[1])`, ['1', '2', '3', 'Error'], 1, 'loads() turns JSON text into a Python list.'),
  E('Which module reads and writes CSV files?', '', ['csv', 'json', 'file', 'sheet'], 0, 'Python has a csv module.'),
  E('What is the main benefit of a with statement for files?', '', ['The file is closed automatically', 'The file opens faster', 'Errors are hidden', 'The file is deleted'], 0, 'with closes the file even if an error happens.'),
  E('What does this code show?', `import json\nd = json.loads('{"n": 5}')\nprint(d["n"] + 1)`, ['5', '6', '"n"', 'Error'], 1, 'The JSON object becomes a dictionary.'),
  E('Which JSON value does Python None become when converted with json.dumps(None)?', '', ['null', 'None', 'nil', 'undefined'], 0, 'JSON represents Python None as null.')],
  medium: [
  M('Given d = {"a": 1} and json already imported, write an expression that turns d into JSON text.', 'import json\nd = {"a": 1}', ['json.dumps(d)'], `'{"a": 1}'`, 'dumps() creates text.'),
  M(`Given text = '[1, 2, 3]' and json already imported, write an expression that gives the Python list.`, `import json\ntext = '[1, 2, 3]'`, ['json.loads(text)'], '[1, 2, 3]', 'loads() parses JSON text.'),
  M('Write the line that imports the csv module.', '', ['import csv'], 'skip', 'Use import.'),
  M('Write the line that imports the json module.', '', ['import json'], 'skip', 'Use import json.')],
  difficult: [
  D('Sum of JSON values', 'Read one line holding a JSON object such as {"a": 1, "b": 2}. Print the sum of all its values.', [['{"a": 1, "b": 2}', '3'], ['{"x": 10}', '10'], ['{}', '0']], 'import json\nd = json.loads(input())\nprint(sum(d.values()))'),
  D('Double a JSON list', 'Read one line holding a JSON list of numbers. Print a JSON list with each number doubled.', [['[1, 2, 3]', '[2, 4, 6]'], ['[]', '[]'], ['[5]', '[10]']], 'import json\nnums = json.loads(input())\nprint(json.dumps([n * 2 for n in nums]))'),
  D('JSON field lookup', 'Read a JSON object line and a key on the next line. Print the value for that key, or "Missing".', [['{"name": "Aria"}\nname', 'Aria'], ['{"a": 1}\nz', 'Missing']], 'import json\nd = json.loads(input())\nk = input()\nprint(d.get(k, "Missing"))')] },
37: { easy: [
  E('What does this code show?', 'it = iter([10, 20])\nnext(it)\nprint(next(it))', ['10', '20', 'None', 'Error'], 1, 'Each next() moves one step. The second call gives 20.'),
  E('What does this code show?', 'def g():\n    yield 1\n    yield 2\nprint(list(g()))', ['[1, 2]', '1', '[2]', 'Error'], 0, 'list() collects every value the generator yields.'),
  E('What does yield do?', '', ['Pauses the function and gives back a value', 'Ends the program', 'Prints a value', 'Imports a module'], 0, 'The function can resume from where it paused.'),
  E('What does this code show?', 'g = (n * 2 for n in range(3))\nprint(sum(g))', ['3', '6', '0', 'Error'], 1, '0 + 2 + 4 = 6.'),
  E('What is the main benefit of a generator?', '', ['It produces values one at a time and saves memory', 'It runs faster than everything', 'It changes the list', 'It prints values'], 0, 'It does not build the whole list at once.'),
  E('What exception is raised when next() runs past the end of an iterator?', '', ['StopIteration', 'IndexError', 'ValueError', 'EndError'], 0, 'Iterators signal completion by raising StopIteration.')],
  medium: [
  M('Given nums = [1, 2, 3], write an expression that creates an iterator from nums.', 'nums = [1, 2, 3]', ['iter(nums)'], 'skip', 'iter() makes an iterator.'),
  M('Given gen = (n for n in range(3)), write an expression that gets its next value.', 'gen = (n for n in range(3))', ['next(gen)'], '0', 'next() takes one value.'),
  M('Write the keyword used inside a function to give back a value and pause.', '', ['yield'], 'skip', 'yield makes a function a generator.'),
  M('Write a generator expression that produces n * n for n in range(1, 4).', '', ['(n * n for n in range(1, 4))', '(n ** 2 for n in range(1, 4))'], 'skip', 'Round brackets create a generator expression.')],
  difficult: [
  D('Even generator', 'Write a generator evens(n) that yields the even numbers from 0 up to n, including n if it is even. Read n and print the values as a list.', [['6', '[0, 2, 4, 6]'], ['0', '[0]'], ['5', '[0, 2, 4]']], 'def evens(n):\n    for i in range(0, n + 1, 2):\n        yield i\nprint(list(evens(int(input()))))'),
  D('Fibonacci generator', 'Write a generator fib(n) that yields the first n Fibonacci numbers, starting 0, 1, 1, 2. Read n and print them as a list.', [['5', '[0, 1, 1, 2, 3]'], ['1', '[0]'], ['8', '[0, 1, 1, 2, 3, 5, 8, 13]']], 'def fib(n):\n    a, b = 0, 1\n    for _ in range(n):\n        yield a\n        a, b = b, a + b\nprint(list(fib(int(input()))))'),
  D('Countdown generator', 'Write a generator down(n) that yields integers from n down to 1. Read n and print them as a list.', [['4', '[4, 3, 2, 1]'], ['1', '[1]']], 'def down(n):\n    while n >= 1:\n        yield n\n        n -= 1\nprint(list(down(int(input()))))')] },
38: { easy: [
  E('What does this code show?', 'def outer(x):\n    def inner():\n        return x\n    return inner\nprint(outer(7)())', ['7', 'x', 'inner', 'Error'], 0, 'inner remembers x from outer even after outer finished.'),
  E('What is a closure?', '', ['An inner function that remembers variables from the outer function', 'A function with no name', 'A loop that never ends', 'A module'], 0, 'The inner function "closes over" the outer variables.'),
  E('What does this code show?', `def deco(f):\n    def w():\n        return f() + "!"\n    return w\n@deco\ndef hi():\n    return "hi"\nprint(hi())`, ['hi', 'hi!', '!', 'Error'], 1, 'The decorator wraps hi() and adds an exclamation mark.'),
  E('What does the @ line above a function do?', '', ['Applies a decorator to it', 'Comments it out', 'Imports it', 'Deletes it'], 0, '@name wraps the function below with name.'),
  E('What does this code show?', 'def counter():\n    n = 0\n    def inc():\n        nonlocal n\n        n += 1\n        return n\n    return inc\nc = counter()\nc()\nprint(c())', ['1', '2', '0', 'Error'], 1, 'The closure keeps n between calls.'),
  E('What does a decorator function usually return?', '', ['A new wrapper function', 'A string', 'None', 'A class'], 0, 'A decorator takes a function and returns a wrapped function.')],
  medium: [
  M('Write the line that applies a decorator named timer to the function below it.', '', ['@timer'], 'skip', 'Put @name on the line above def.'),
  M('Given a function outer(x) that returns an inner function multiplying its input y by x, write an expression that calls outer(3) and then calls the result with 4.', 'def outer(x):\n    def inner(y):\n        return x * y\n    return inner', ['outer(3)(4)'], '12', 'Call the returned function straight away.'),
  M('Write the keyword that lets an inner function change a variable of the outer function.', '', ['nonlocal'], 'skip', 'nonlocal refers to the enclosing function.'),
  M('Given def add_n(n): return lambda x: x + n, write an expression that calls add_n(5) with 10.', 'def add_n(n):\n    return lambda x: x + n', ['add_n(5)(10)'], '15', 'add_n(5) returns a function, then (10) calls it.')],
  difficult: [
  D('Double decorator', 'Write a decorator double that doubles the number a function returns. Apply it to a function that returns the integer given to it, then read an integer and print the decorated result.', [['4', '8'], ['0', '0'], ['-5', '-10']], 'def double(f):\n    def w(*a):\n        return f(*a) * 2\n    return w\n@double\ndef get(n):\n    return n\nprint(get(int(input())))'),
  D('Multiplier closure', 'Write a function make_multiplier(n) that returns a function multiplying its input by n. Read n and then x (one per line) and print make_multiplier(n)(x).', [['3\n4', '12'], ['0\n9', '0'], ['5\n-2', '-10']], 'def make_multiplier(n):\n    def m(x):\n        return x * n\n    return m\nn = int(input())\nx = int(input())\nprint(make_multiplier(n)(x))'),
  D('Shout decorator', 'Write a decorator shout that uppercases the string returned by a function. Apply it to echo(s) returning s. Read a string and print echo(s).', [['hello', 'HELLO'], ['Code', 'CODE']], 'def shout(f):\n    def w(*a):\n        return f(*a).upper()\n    return w\n@shout\ndef echo(s):\n    return s\nprint(echo(input()))')] },
39: { easy: [
  E('What does this code show?', `import re\nprint(re.findall(r"\\d", "a1b2"))`, [`['1', '2']`, '12', `['a', 'b']`, 'Error'], 0, '\\d matches one digit and findall returns every match as a list.'),
  E('What does this code show?', `import re\nprint(bool(re.match(r"[a-z]+", "abc")))`, ['True', 'False', 'abc', 'Error'], 0, 'The text starts with lowercase letters, so it matches.'),
  E('What does \\d match in a regular expression?', '', ['A digit', 'A letter', 'A space', 'Any character'], 0, '\\d means digit.'),
  E('What does this code show?', `import re\nprint(re.sub(r"a", "b", "banana"))`, ['bbnbnb', 'banana', 'bnnn', 'Error'], 0, 'sub() replaces every a with b.'),
  E('Which function finds all the matches in a text?', '', ['findall', 'match', 'search', 'sub'], 0, 'findall returns a list of all matches.'),
  E('Why do we put r before a regex string like r"\\d+"?', '', ['To make it a raw string so backslashes are kept as-is', 'To run it faster', 'To make it uppercase', 'To reverse the pattern'], 0, 'Raw strings prevent Python from treating \\ as string escapes.')],
  medium: [
  M('Write the raw pattern string that matches one or more digits.', '', [`r"\\d+"`], 'skip', '\\d is a digit and + means one or more.'),
  M('Given import re, write an expression that finds all the digits in "a1b2c3" as a list.', 'import re', [`re.findall(r"\\d", "a1b2c3")`], `['1', '2', '3']`, 'Use findall().'),
  M('Given import re, write an expression that replaces every digit in "a1b2" with #.', 'import re', [`re.sub(r"\\d", "#", "a1b2")`, `re.sub("\\\\d", "#", "a1b2")`], '"a#b#"', 'sub(pattern, replacement, text).'),
  M('Write the line that imports the regular expressions module.', '', ['import re'], 'skip', 'Python’s regex module is named re.')],
  difficult: [
  D('Find the numbers', 'Read a sentence. Print all the whole numbers found in it as a list of strings.', [['abc 12 de 345', "['12', '345']"], ['no digits', '[]'], ['7 up 8', "['7', '8']"]], `import re\nprint(re.findall(r"\\d+", input()))`),
  D('Squeeze spaces', 'Read a text. Replace every run of spaces with a single space and print it.', [['a   b', 'a b'], ['x  y   z', 'x y z'], ['one', 'one']], `import re\nprint(re.sub(r" +", " ", input()))`),
  D('Only letters', 'Read a string and print only its ASCII letters joined together using re.findall(r"[A-Za-z]", ...).', [['a1b2c!', 'abc'], ['99', '']], `import re\nprint("".join(re.findall(r"[A-Za-z]", input())))`)] },
40: { easy: [
  E('What does this code show?', 'print(list(enumerate("ab")))', [`[(0, 'a'), (1, 'b')]`, '[0, 1]', `['a', 'b']`, 'Error'], 0, 'enumerate pairs each item with its position.'),
  E('What does this code show?', 'print(sorted(["bb", "a", "ccc"], key=len))', [`['a', 'bb', 'ccc']`, `['ccc', 'bb', 'a']`, `['bb', 'a', 'ccc']`, 'Error'], 0, 'key=len sorts by length.'),
  E('What does this code show?', 'print(any([0, 0, 1]))', ['True', 'False', '1', 'Error'], 0, 'One item is truthy, so any() is True.'),
  E('Which methods must a class define to work with a with statement?', '', ['__enter__ and __exit__', '__init__ and __str__', '__add__ and __len__', 'start and stop'], 0, 'with calls __enter__ first and __exit__ last.'),
  E('What does this code show?', 'print(list(zip("ab", [1, 2])))', [`[('a', 1), ('b', 2)]`, `['a', 'b']`, '[1, 2]', 'Error'], 0, 'zip pairs items from both sequences.'),
  E('What does all([True, True, False]) return?', '', ['False', 'True', 'None', 'Error'], 0, 'all() is True only if every item is truthy.')],
  medium: [
  M('Given words = ["bb", "a", "ccc"], write an expression that gives the words sorted by length.', 'words = ["bb", "a", "ccc"]', ['sorted(words, key=len)'], `['a', 'bb', 'ccc']`, 'key=len sorts by length.'),
  M('Given nums = [1, 2, 3], write an expression that is True when all the numbers are positive.', 'nums = [1, 2, 3]', ['all(n > 0 for n in nums)', 'all([n > 0 for n in nums])', 'all(x > 0 for x in nums)', 'all([x > 0 for x in nums])'], 'True', 'all() checks every item.'),
  M('Write the first line of a with block that opens data.txt as f.', '', ['with open("data.txt") as f:'], 'skip', 'with open(name) as f:'),
  M('Given a = [1, 2] and b = [3, 4], write an expression for a list of zipped pairs.', 'a = [1, 2]\nb = [3, 4]', ['list(zip(a, b))'], '[(1, 3), (2, 4)]', 'Wrap zip() in list().')],
  difficult: [
  D('Sort by length', 'Read a line of words. Print the words sorted by length, shortest first, as a list. Words of the same length keep their original order.', [['bb a ccc', "['a', 'bb', 'ccc']"], ['one two six', "['one', 'two', 'six']"], ['aa b', "['b', 'aa']"]], 'words = input().split()\nprint(sorted(words, key=len))'),
  D('Bold tag manager', 'Write a context manager class Tag whose __enter__ prints <b> and whose __exit__ prints </b>. Read a word and print it inside a with Tag(): block.', [['hi', '<b>\nhi\n</b>'], ['x', '<b>\nx\n</b>']], 'class Tag:\n    def __enter__(self):\n        print("<b>")\n    def __exit__(self, *args):\n        print("</b>")\nwith Tag():\n    print(input())'),
  D('Pair and sum', 'Read two lines of space-separated integers of equal length. Print a list of the sums of each pair using zip().', [['1 2 3\n4 5 6', '[5, 7, 9]'], ['10\n5', '[15]']], 'a = [int(x) for x in input().split()]\nb = [int(x) for x in input().split()]\nprint([x + y for x, y in zip(a, b)])')] }
}
