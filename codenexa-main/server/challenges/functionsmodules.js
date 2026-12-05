// Question bank for Days 22–27 (Functions and Modules).
import { E, M, D } from './helpers.js'
export const functionsmodules = {
22: { easy: [
  E('What does this code show?', 'def hello():\n    print("Hi")\nhello()', ['Hi', 'hello', 'Nothing', 'Error'], 0, 'The function is defined and then called, so it prints Hi.'),
  E('Which keyword defines a function?', '', ['def', 'func', 'function', 'define'], 0, 'Python uses def.'),
  E('What does this code show?', 'def double(n):\n    return n * 2\nprint(double(4))', ['4', '8', 'double', 'Error'], 1, 'double(4) returns 4 * 2.'),
  E('What does this code show?', 'def f():\n    print("A")\nprint("B")', ['A', 'B', 'AB', 'Error'], 1, 'The function is never called, so A is never printed.'),
  E('What does a function return when it has no return statement?', '', ['None', '0', 'An empty string', 'It raises an error'], 0, 'Python returns None by default.'),
  E('What does this code show?', 'def greet(name):\n    return "Hi " + name\nprint(greet("Sam"))', ['Hi Sam', 'Sam', 'greet', 'Error'], 0, 'The argument "Sam" is passed to parameter name.')],
  medium: [
  M('Write the first line of a function named add that takes a and b.', '', ['def add(a, b):'], 'skip', 'def name(parameters): ends with a colon.'),
  M('Given def square(n) that returns n * n, write an expression that calls it with 5.', 'def square(n):\n    return n * n', ['square(5)'], '25', 'Put the argument in brackets.'),
  M('Write a statement that returns x plus 1 from inside a function.', '', ['return x + 1'], 'skip', 'return sends a value back to the caller.'),
  M('Given def greet(): return "Hi", write an expression that calls greet.', 'def greet():\n    return "Hi"', ['greet()'], '"Hi"', 'Empty parentheses call a zero-parameter function.')],
  difficult: [
  D('Double it', 'Define a function double(n) that returns n times 2. Read an integer and print double of it.', [['4', '8'], ['0', '0'], ['-3', '-6']], 'def double(n):\n    return n * 2\nprint(double(int(input())))'),
  D('Square it', 'Define a function square(n) that returns n * n. Read an integer and print square(n).', [['5', '25'], ['-4', '16']], 'def square(n):\n    return n * n\nprint(square(int(input())))'),
  D('Is positive function', 'Define a function is_pos(n) returning True if n > 0 else False. Read an integer and print is_pos(n).', [['7', 'True'], ['0', 'False'], ['-2', 'False']], 'def is_pos(n):\n    return n > 0\nprint(is_pos(int(input())))')] },
23: { easy: [
  E('What does this code show?', 'def add(a, b=10):\n    return a + b\nprint(add(5))', ['5', '10', '15', 'Error'], 2, 'b uses its default value 10, so 5 + 10.'),
  E('What does this code show?', 'def sub(a, b):\n    return a - b\nprint(sub(b=2, a=10))', ['8', '-8', '12', 'Error'], 0, 'Names decide the values: a is 10 and b is 2.'),
  E('What does this code show?', 'def f():\n    return 1\n    print("x")\nprint(f())', ['1', 'x', 'None', 'Error'], 0, 'return ends the function, so the print never runs.'),
  E('What does this code show?', 'def pair(a, b):\n    return a, b\nx, y = pair(1, 2)\nprint(y)', ['1', '2', '(1, 2)', 'Error'], 1, 'The function returns a tuple that is unpacked into x and y.'),
  E('A function prints 3 but has no return. What does r = show(3) store in r?', '', ['3', 'None', '0', 'An error'], 1, 'No return statement means None.'),
  E('In def f(a, b=1): which parameter is optional when calling f?', '', ['b', 'a', 'Both a and b', 'Neither'], 0, 'Parameters with = have a default value.')],
  medium: [
  M('Write the first line of a function named power with parameters base and exp, where exp defaults to 2.', '', ['def power(base, exp=2):'], 'skip', 'Write the default with = in the parameter list.'),
  M('Given def add(a, b): return a + b, write a call that passes b=3 and a=4 by name.', 'def add(a, b):\n    return a + b', ['add(b=3, a=4)', 'add(a=4, b=3)'], '7', 'Keyword arguments can be in any order.'),
  M('Given def area(w, h): return w * h, write an expression for the area when w is 3 and h is 5.', 'def area(w, h):\n    return w * h', ['area(3, 5)', 'area(w=3, h=5)', 'area(h=5, w=3)'], '15', 'Pass the arguments in order or by name.'),
  M('Write a statement that returns both a and b from a function.', '', ['return a, b'], 'skip', 'Separate the values with a comma to return a tuple.')],
  difficult: [
  D('Average of two', 'Write a function average(a, b) that returns their average. Read two integers (one per line) and print the average.', [['4\n6', '5.0'], ['1\n2', '1.5'], ['0\n0', '0.0']], 'def average(a, b):\n    return (a + b) / 2\nprint(average(int(input()), int(input())))'),
  D('Power with default', 'Write a function power(base, exp=2) that returns base ** exp. Read base and exp (one per line); if exp is 0 print power(base, 0), otherwise print power(base, exp).', [['3\n2', '9'], ['2\n5', '32'], ['7\n0', '1']], 'def power(base, exp=2):\n    return base ** exp\nb = int(input())\ne = int(input())\nprint(power(b, e))'),
  D('Min and max pair', 'Write a function bounds(nums) that returns (min(nums), max(nums)). Read space-separated integers and print min then max on one line.', [['4 1 9', '1 9'], ['5 5', '5 5']], 'def bounds(nums):\n    return min(nums), max(nums)\nlo, hi = bounds([int(x) for x in input().split()])\nprint(lo, hi)')] },
24: { easy: [
  E('What does this code show?', 'def total(*args):\n    return sum(args)\nprint(total(1, 2, 3))', ['3', '6', '(1, 2, 3)', 'Error'], 1, '*args collects all the arguments into a tuple.'),
  E('What does this code show?', 'def f(**kwargs):\n    return len(kwargs)\nprint(f(a=1, b=2))', ['1', '2', '3', 'Error'], 1, '**kwargs collects keyword arguments into a dictionary.'),
  E('What does this code show?', 'x = 5\ndef f():\n    x = 10\nf()\nprint(x)', ['5', '10', '15', 'Error'], 0, 'The x inside f is a separate local variable.'),
  E('What does this code show?', 'x = 5\ndef f():\n    global x\n    x = 10\nf()\nprint(x)', ['5', '10', '15', 'Error'], 1, 'global makes f change the outer x.'),
  E('What type is args inside def f(*args)?', '', ['A tuple', 'A list', 'A dictionary', 'A set'], 0, '*args gives a tuple.'),
  E('What type is kwargs inside def f(**kwargs)?', '', ['A dictionary', 'A tuple', 'A list', 'A set'], 0, '**kwargs collects keyword pairs into a dict.')],
  medium: [
  M('Write the first line of a function named total that accepts any number of positional arguments.', '', ['def total(*args):'], 'skip', 'Use *args in the parameter list.'),
  M('Given def count(**kwargs): return len(kwargs), write a call that passes a=1 and b=2.', 'def count(**kwargs):\n    return len(kwargs)', ['count(a=1, b=2)', 'count(b=2, a=1)'], '2', 'Keyword arguments are collected by **kwargs.'),
  M('Write the statement that lets a function change the global variable score.', '', ['global score'], 'skip', 'Declare global before assigning.'),
  M('Write the first line of a function named info that accepts any keyword arguments as kwargs.', '', ['def info(**kwargs):'], 'skip', '**kwargs gathers keyword arguments.')],
  difficult: [
  D('Add them all', 'Write a function add_all(*nums) that returns the sum of all its arguments. Read a line of integers separated by spaces and print add_all of those numbers (unpack the list with *).', [['1 2 3', '6'], ['5', '5'], ['10 -4', '6']], 'def add_all(*nums):\n    return sum(nums)\nvalues = [int(x) for x in input().split()]\nprint(add_all(*values))'),
  D('Multiply all', 'Write a function prod(*nums) that multiplies all its arguments together. Read space-separated integers and print prod(*values).', [['2 3 4', '24'], ['5', '5']], 'def prod(*nums):\n    r = 1\n    for n in nums:\n        r *= n\n    return r\nvalues = [int(x) for x in input().split()]\nprint(prod(*values))'),
  D('Format tags', 'Write a function show(**tags) that prints each key=value sorted by key, one per line. Read two lines "k1 v1" and "k2 v2" and call show(**d).', [['b 2\na 1', 'a=1\nb=2'], ['x 9\ny 3', 'x=9\ny=3']], 'def show(**tags):\n    for k in sorted(tags):\n        print(f"{k}={tags[k]}")\nd = {}\nfor _ in range(2):\n    k, v = input().split()\n    d[k] = v\nshow(**d)')] },
25: { easy: [
  E('What does this code show?', 'f = lambda x: x * 3\nprint(f(4))', ['7', '12', 'x * 3', 'Error'], 1, 'The lambda multiplies its input by 3.'),
  E('What does this code show?', 'print(list(map(lambda x: x + 1, [1, 2, 3])))', ['[2, 3, 4]', '[1, 2, 3]', '[1, 2, 3, 1]', 'Error'], 0, 'map() applies the function to every item.'),
  E('What does this code show?', 'print(list(filter(lambda x: x > 2, [1, 2, 3, 4])))', ['[3, 4]', '[1, 2]', '[2, 3, 4]', '[4]'], 0, 'filter() keeps items for which the function is True.'),
  E('What does this code show?', 'from functools import reduce\nprint(reduce(lambda a, b: a + b, [1, 2, 3, 4]))', ['4', '6', '10', 'Error'], 2, 'reduce() combines items one pair at a time into one value.'),
  E('What does filter() do?', '', ['Keeps the items for which the function returns True', 'Changes every item', 'Combines all items into one', 'Sorts the items'], 0, 'filter() selects items.'),
  E('What does this code show?', 'print((lambda a, b: a + b)(2, 5))', ['7', '25', '5', 'Error'], 0, 'A lambda can take multiple parameters separated by commas.')],
  medium: [
  M('Write a lambda that doubles x.', '', ['lambda x: x * 2', 'lambda x: 2 * x', 'lambda x: x + x'], 'fn:3=6', 'Form: lambda parameter: expression.'),
  M('Given nums = [1, 2, 3], write an expression using map and a lambda that gives a list of the numbers plus 10.', 'nums = [1, 2, 3]', ['list(map(lambda x: x + 10, nums))', 'list(map(lambda n: n + 10, nums))'], '[11, 12, 13]', 'Wrap map() in list() to see the results.'),
  M('Given nums = [1, 2, 3, 4], write an expression using filter and a lambda that keeps only the even numbers as a list.', 'nums = [1, 2, 3, 4]', ['list(filter(lambda x: x % 2 == 0, nums))', 'list(filter(lambda n: n % 2 == 0, nums))'], '[2, 4]', 'The lambda must return True for the items you keep.'),
  M('Write a lambda that adds a and b.', '', ['lambda a, b: a + b', 'lambda a, b: b + a'], 'skip', 'Separate parameters with a comma before the colon.')],
  difficult: [
  D('Squares with map', 'Read a line of integers separated by spaces. Print a list of their squares, using map and a lambda.', [['1 2 3', '[1, 4, 9]'], ['5', '[25]'], ['-2 4', '[4, 16]']], 'nums = [int(x) for x in input().split()]\nprint(list(map(lambda n: n * n, nums)))'),
  D('Positives with filter', 'Read a line of integers separated by spaces. Print a list of only the positive ones, using filter and a lambda.', [['1 -2 3', '[1, 3]'], ['-1 -5', '[]'], ['4', '[4]']], 'nums = [int(x) for x in input().split()]\nprint(list(filter(lambda n: n > 0, nums)))'),
  D('Product with reduce', 'Read a line of space-separated integers and print their product using functools.reduce and a lambda.', [['2 3 4', '24'], ['5 2', '10']], 'from functools import reduce\nnums = [int(x) for x in input().split()]\nprint(reduce(lambda a, b: a * b, nums))')] },
26: { easy: [
  E('What does this code show?', 'def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\nprint(fact(4))', ['10', '24', '12', 'Error'], 1, '4 × 3 × 2 × 1 = 24.'),
  E('What must every recursive function have so it can stop?', '', ['A base case', 'A loop', 'A global variable', 'A lambda'], 0, 'The base case ends the recursion.'),
  E('What does this code show?', 'def countdown(n):\n    if n == 0:\n        return 0\n    return n + countdown(n - 1)\nprint(countdown(3))', ['3', '6', '0', 'Error'], 1, '3 + 2 + 1 + 0 = 6.'),
  E('What does this code show?', 'def apply(f, x):\n    return f(x)\nprint(apply(abs, -5))', ['-5', '5', 'abs', 'Error'], 1, 'Functions can be passed as arguments. apply calls abs(-5).'),
  E('What happens with a recursive function that has no base case?', '', ['Python raises a RecursionError', 'It returns None', 'It stops after 10 calls', 'It runs once'], 0, 'It keeps calling itself until Python stops it.'),
  E('What does this code show?', 'def fib(n):\n    return n if n <= 1 else fib(n - 1) + fib(n - 2)\nprint(fib(5))', ['3', '5', '8', 'Error'], 1, 'Fibonacci sequence: 0, 1, 1, 2, 3, 5.')],
  medium: [
  M('Given def twice(f, x): return f(f(x)), write a call that applies twice with a lambda adding 3, starting from 1.', 'def twice(f, x):\n    return f(f(x))', ['twice(lambda n: n + 3, 1)', 'twice(lambda x: x + 3, 1)'], '7', 'Pass the lambda as the first argument.'),
  M('Given def fact(n): return 1 if n <= 1 else n * fact(n - 1), write the call for 5 factorial.', 'def fact(n):\n    return 1 if n <= 1 else n * fact(n - 1)', ['fact(5)'], '120', 'Call it with 5.'),
  M('Given def apply(f, x): return f(x), write a call that applies len to the text "python".', 'def apply(f, x):\n    return f(x)', ['apply(len, "python")'], '6', 'Pass len without brackets.'),
  M('Given def s(n): return 0 if n == 0 else n + s(n - 1), write the call for the sum 1 to 4.', 'def s(n):\n    return 0 if n == 0 else n + s(n - 1)', ['s(4)'], '10', 'Pass 4 to sum 4 + 3 + 2 + 1.')],
  difficult: [
  D('Factorial', 'Write a recursive function fact(n). Read an integer n (0 to 10) and print fact(n).', [['5', '120'], ['0', '1'], ['10', '3628800']], 'def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\nprint(fact(int(input())))'),
  D('Digit sum with recursion', 'Write a recursive function that returns the sum of the digits of a non-negative integer. Read n and print the result.', [['123', '6'], ['9', '9'], ['1000', '1']], 'def digit_sum(n):\n    if n < 10:\n        return n\n    return n % 10 + digit_sum(n // 10)\nprint(digit_sum(int(input())))'),
  D('Recursive power', 'Write a recursive function pow_rec(base, exp) that computes base ** exp for exp >= 0. Read base and exp (one per line) and print the result.', [['2\n4', '16'], ['5\n0', '1']], 'def pow_rec(base, exp):\n    if exp == 0:\n        return 1\n    return base * pow_rec(base, exp - 1)\nprint(pow_rec(int(input()), int(input())))')] },
27: { easy: [
  E('What does this code show?', 'import math\nprint(math.sqrt(16))', ['4', '4.0', '16', 'Error'], 1, 'sqrt() always returns a float.'),
  E('What does this code show?', 'from math import floor\nprint(floor(3.9))', ['3', '4', '3.9', 'Error'], 0, 'floor() rounds down.'),
  E('Which statement brings in the math module?', '', ['import math', 'include math', 'using math', 'get math'], 0, 'Python uses import.'),
  E('What does this code show?', 'from collections import Counter\nprint(Counter("hello")["l"])', ['1', '2', '3', 'Error'], 1, 'Counter counts how many times each item appears.'),
  E('What makes a folder a Python package?', '', ['It holds modules and usually an __init__.py file', 'It has a .exe file', 'It is named package', 'It contains only text files'], 0, 'A package is a folder of modules.'),
  E('Which keyword gives an imported module a shorter nickname?', '', ['as', 'alias', 'for', 'into'], 0, 'For example: import math as m.')],
  medium: [
  M('Write the statement that imports the math module.', '', ['import math'], 'skip', 'Use import followed by the module name.'),
  M('Using the math module (already imported), write an expression for the square root of 25.', 'import math', ['math.sqrt(25)'], '5.0', 'Call the function with the module name and a dot.'),
  M('Write a statement that imports only ceil from math.', '', ['from math import ceil'], 'skip', 'Form: from module import name.'),
  M('Using the math module (already imported), write an expression for math.factorial(4).', 'import math', ['math.factorial(4)'], '24', 'math.factorial computes n!.')],
  difficult: [
  D('Square root', 'Use the math module. Read a number and print its square root rounded to 2 decimal places.', [['16', '4.0'], ['2', '1.41'], ['10', '3.16']], 'import math\nprint(round(math.sqrt(float(input())), 2))'),
  D('Most common character', 'Use collections.Counter. Read a word and print the most common character (if tied, first appearing).', [['banana', 'a'], ['hello', 'l']], 'from collections import Counter\nprint(Counter(input()).most_common(1)[0][0])'),
  D('Greatest common divisor', 'Use math.gcd. Read two integers (one per line) and print their greatest common divisor.', [['12\n18', '6'], ['7\n5', '1']], 'import math\nprint(math.gcd(int(input()), int(input())))')] }
}
