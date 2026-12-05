// Question bank for Days 1–7 (server only: answers never reach the browser before grading).
// E = Easy multiple choice (code optional) · M = Medium (accepted answers, v = expected result for verification)
// D = Difficult coding problem (tests are [stdin, expected stdout]; ref is a reference solution used only by tests)
import { controlflow } from './controlflow.js'
import { datastructures } from './datastructures.js'
import { functionsmodules } from './functionsmodules.js'
import { oop } from './oop.js'
import { advanced } from './advanced.js'
import { projects } from './projects.js'
const E = (q, code, c, a, why) => ({ q, code, c, a, why })
const M = (t, pre, a, v, why) => ({ t, pre, a, v, why })
const D = (title, prompt, tests, ref) => ({ title, prompt, starter: '# Write your code below\n', tests, ref })
const T = (n) => `<class '${n}'>`
const types = [T('int'), T('float'), T('str'), T('bool')]
export const bank = {
1: { easy: [
  E('Which line displays Hello on the screen?', '', [`print("Hello")`, `echo "Hello"`, `Print(Hello)`, `show("Hello")`], 0, 'print() with the text in quotes is correct. Python is case-sensitive, so Print fails.'),
  E('What does this code show?', `print("Hi", "there")`, ['Hi there', 'Hithere', 'Hi, there', 'Error'], 0, 'print() puts a space between values by default.'),
  E('What does this code show?', `print("a", "b", sep="")`, ['a b', 'ab', 'a,b', 'Error'], 1, 'sep="" removes the separator, so the values join together.'),
  E('Which file extension do Python scripts use?', '', ['.py', '.pt', '.python', '.exe'], 0, 'Python files end in .py.'),
  E('What does this code show?', `print("One", end="-")\nprint("Two")`, ['One-Two', 'One Two', 'One\nTwo', 'Error'], 0, 'end="-" replaces the newline with a dash.'),
  E('Which symbol starts a single-line comment in Python?', '', ['#', '//', '/*', '--'], 0, 'Python ignores everything after # on that line.')],
  medium: [
  M('Write a statement that prints Python Rocks.', '', [`print("Python Rocks")`], 'out:Python Rocks', 'Put the text in quotes inside print().'),
  M('Write a print call that shows a-b-c from the values "a", "b" and "c" using sep.', '', [`print("a", "b", "c", sep="-")`], 'out:a-b-c', 'sep="-" places a dash between each value.'),
  M('Write a print call that shows the number 10 (no quotes).', '', ['print(10)'], 'out:10', 'Numbers do not need quotes.'),
  M('Write a print call that shows 1*2*3 from 1, 2 and 3 using sep.', '', ['print(1, 2, 3, sep="*")'], 'out:1*2*3', 'sep="*" places * between the numbers.')],
  difficult: [
  D('Hello, CodeNexa!', 'Print exactly: Hello, CodeNexa!', [['', 'Hello, CodeNexa!']], 'print("Hello, CodeNexa!")'),
  D('Two lines', 'Print Line 1 on the first line and Line 2 on the second line.', [['', 'Line 1\nLine 2']], 'print("Line 1")\nprint("Line 2")'),
  D('Dash join', 'Print A-B-C on one line using print() with sep="-".', [['', 'A-B-C']], 'print("A", "B", "C", sep="-")')] },
2: { easy: [
  E('Which is a valid variable name?', '', ['user_name', '2user', 'user-name', 'for'], 0, 'Names cannot start with a digit, contain dashes or be keywords like for.'),
  E('What does this code show?', 'x = 3\ny = x\nx = 7\nprint(y)', ['3', '7', '10', 'Error'], 0, 'y copied the value 3 when it was assigned. Changing x later does not change y.'),
  E('Which symbol assigns a value to a variable?', '', ['=', '==', '!=', '->'], 0, '= assigns. == compares.'),
  E('What does this code show?', 'a, b = 1, 2\nprint(a, b)', ['1 2', '12', '(1, 2)', 'Error'], 0, 'Python can assign two names at once. print() separates them with a space.'),
  E('What does this code show?', 'a = 4\nb = 5\na, b = b, a\nprint(a, b)', ['5 4', '4 5', '5 5', 'Error'], 0, 'a, b = b, a swaps the two values in one line.'),
  E('Which variable name follows Python snake_case style?', '', ['max_score', 'max score', '9score', 'class'], 0, 'snake_case joins lowercase words with underscores.')],
  medium: [
  M('Write a statement that stores 25 in a variable named age.', '', ['age = 25'], 'var:age == 25', 'Name on the left, value on the right.'),
  M('Given a = 4 and b = 9, write an expression for their sum.', 'a = 4\nb = 9', ['a + b', 'b + a'], '13', 'Use + on the two variables.'),
  M('Given x = 5, write a statement that changes x to 12.', 'x = 5', ['x = 12'], 'var:x == 12', 'Assigning again replaces the old value.'),
  M('Given x = 1 and y = 2, write one line that swaps x and y.', 'x = 1\ny = 2', ['x, y = y, x', 'y, x = x, y'], 'var:x == 2 and y == 1', 'Tuple unpacking swaps values without a temp variable.')],
  difficult: [
  D('Product of two variables', 'Create a = 12 and b = 8, then print their product.', [['', '96']], 'a = 12\nb = 8\nprint(a * b)'),
  D('Swap values', 'Read two lines a and b, swap them, then print a then b (one per line).', [['first\nsecond', 'second\nfirst'], ['10\n20', '20\n10']], 'a = input()\nb = input()\na, b = b, a\nprint(a)\nprint(b)'),
  D('Triple score', 'Create score = 15, double it, add 5, and print the final score.', [['', '35']], 'score = 15\nscore = score * 2 + 5\nprint(score)')] },
3: { easy: [
  E('What does this code show?', 'print(type(3.0))', types, 1, '3.0 has a decimal point, so it is a float.'),
  E('What does this code show?', 'print(type("3"))', types, 2, 'Anything in quotes is a string.'),
  E('Which is a bool value?', '', [`"True"`, 'True', '1', `"yes"`], 1, 'True without quotes is a bool.'),
  E('What does this code show?', 'print(type(10 / 2))', types, 1, '/ always gives a float, even when the result is whole.'),
  E('What does this code show?', 'print(type(5 > 3))', types, 3, 'Comparisons give True or False, which are bool values.'),
  E('What does this code show?', 'print(type(-42))', types, 0, 'Negative whole numbers are still int.')],
  medium: [
  M('Write an expression that gives the type of 5.5.', '', ['type(5.5)'], 'float', 'type() returns the class of a value.'),
  M('Write an expression that gives the type of the text "hello".', '', ['type("hello")'], 'str', 'Text in quotes is a str.'),
  M('Given value = 3.7, write an expression that gives its type.', 'value = 3.7', ['type(value)'], 'float', 'Pass the variable to type().'),
  M('Given flag = False, write an expression that gives its type.', 'flag = False', ['type(flag)'], 'bool', 'False without quotes is a bool.')],
  difficult: [
  D('Find the type', 'Print the type of the value 3.5 using type().', [['', T('float')]], 'print(type(3.5))'),
  D('Four types', 'Print the types of 7, 7.0, "7", and True, each on its own line.', [['', `${T('int')}\n${T('float')}\n${T('str')}\n${T('bool')}`]], 'print(type(7))\nprint(type(7.0))\nprint(type("7"))\nprint(type(True))'),
  D('Check int check', 'Create x = 100 and print isinstance(x, int).', [['', 'True']], 'x = 100\nprint(isinstance(x, int))')] },
4: { easy: [
  E('What does this code show?', 'print(int("8") + 2)', ['10', '82', '"10"', 'Error'], 0, 'int("8") becomes the number 8, so 8 + 2 = 10.'),
  E('What does this code show?', 'print(str(8) + "2")', ['10', '82', '8 2', 'Error'], 1, 'str(8) is text, so + joins the two strings.'),
  E('What does this code show?', 'print(float(4))', ['4', '4.0', '"4"', 'Error'], 1, 'float() turns 4 into 4.0.'),
  E('What does this code show?', 'print(int(7.9))', ['8', '7', '7.9', 'Error'], 1, 'int() cuts off the decimals. It does not round.'),
  E('Which call raises a ValueError?', '', ['int("12")', 'int("abc")', 'float("1.5")', 'str(12)'], 1, '"abc" is not a number, so int() cannot convert it.'),
  E('What does this code show?', 'print(bool(0), bool(5))', ['False True', 'True False', 'False False', 'True True'], 0, '0 is falsy and non-zero numbers are truthy.')],
  medium: [
  M('Convert the text "25" to an integer.', '', ['int("25")'], '25', 'Use int().'),
  M('Given n = 9, write an expression that gives the text "9".', 'n = 9', ['str(n)'], '"9"', 'Use str().'),
  M('Convert 3 to a float.', '', ['float(3)'], '3.0', 'Use float().'),
  M('Given s = "4" and t = "6", write an expression that gives the number 10.', 's = "4"\nt = "6"', ['int(s) + int(t)', 'int(t) + int(s)'], '10', 'Convert both to int before adding.')],
  difficult: [
  D('Read, convert, add one', 'Read a whole number from the user and print that number plus 1.', [['41', '42'], ['-1', '0'], ['99', '100']], 'print(int(input()) + 1)'),
  D('Decimal sum', 'Read two decimal numbers (one per line) and print their sum.', [['1.5\n2.5', '4.0'], ['0.5\n1.25', '1.75']], 'print(float(input()) + float(input()))'),
  D('Whole part', 'Read a decimal number and print only its whole-number integer part.', [['7.9', '7'], ['3.0', '3']], 'print(int(float(input())))')] },
5: { easy: [
  E('What does this code show?', 'print(9 // 2)', ['4.5', '4', '5', '1'], 1, '// is floor division and drops the decimals.'),
  E('What does this code show?', 'print(9 % 4)', ['2', '1', '0', '2.25'], 1, '9 divided by 4 is 2 remainder 1.'),
  E('What does this code show?', 'print(2 ** 4)', ['8', '6', '16', '24'], 2, '** is power: 2 × 2 × 2 × 2.'),
  E('What does this code show?', 'x = 10\nx -= 3\nprint(x)', ['13', '7', '3', '10'], 1, 'x -= 3 means x = x - 3.'),
  E('What does this code show?', 'print(3 != 3)', ['True', 'False', '0', 'Error'], 1, '3 is equal to 3, so != gives False.'),
  E('Which operator tests equality?', '', ['=', '==', '!=', '<>'], 1, '== compares values. = stores a value.')],
  medium: [
  M('Given a = 17, write an expression for the remainder when a is divided by 5.', 'a = 17', ['a % 5'], '2', 'Use % for the remainder.'),
  M('Write an expression for 7 to the power of 3.', '', ['7 ** 3', 'pow(7, 3)'], '343', 'Use ** or pow().'),
  M('Given n = 8, write an expression that is True when n is even.', 'n = 8', ['n % 2 == 0'], 'True', 'Even numbers leave remainder 0 when divided by 2.'),
  M('Given score = 50, write a statement that adds 10 to score using +=.', 'score = 50', ['score += 10'], 'var:score == 60', '+= adds and stores in one step.')],
  difficult: [
  D('Sum, difference, product', 'Read two integers (one per line). Print their sum, then their difference (first minus second), then their product, each on its own line.', [['6\n3', '9\n3\n18'], ['10\n10', '20\n0\n100']], 'a = int(input())\nb = int(input())\nprint(a + b)\nprint(a - b)\nprint(a * b)'),
  D('Quotient and remainder', 'Read two integers a and b (one per line). Print a // b then a % b, each on its own line.', [['17\n5', '3\n2'], ['20\n4', '5\n0']], 'a = int(input())\nb = int(input())\nprint(a // b)\nprint(a % b)'),
  D('Power up', 'Read two integers base and exp (one per line). Print base to the power of exp.', [['2\n5', '32'], ['3\n0', '1']], 'print(int(input()) ** int(input()))')] },
6: { easy: [
  E('What does this code show?', 'print(True and False)', ['True', 'False', '0', 'Error'], 1, 'and needs both sides True.'),
  E('What does this code show?', 'print(not (5 > 3))', ['True', 'False', '5', 'Error'], 1, '5 > 3 is True, and not flips it.'),
  E('What does this code show?', 'print("x" in "xyz")', ['True', 'False', 'x', 'Error'], 0, '"x" appears inside "xyz".'),
  E('What does this code show?', 'print(5 & 1)', ['5', '1', '0', '4'], 1, '5 is 101 and 1 is 001 in binary. Only the last bit matches.'),
  E('What does this code show?', 'a = [1, 2]\nb = a\nprint(a is b)', ['True', 'False', '[1, 2]', 'Error'], 0, 'b points to the same list object as a.'),
  E('What does this code show?', 'print(4 | 1)', ['4', '1', '5', '0'], 2, '100 OR 001 gives 101, which is 5.')],
  medium: [
  M('Given age = 15, write an expression that is True when age is from 13 to 19 inclusive.', 'age = 15', ['age >= 13 and age <= 19', '13 <= age <= 19'], 'True', 'Combine two comparisons with and.'),
  M('Write an expression that checks whether "a" is inside "banana".', '', ['"a" in "banana"'], 'True', 'Use the in operator.'),
  M('Given x = 6, write an expression that is True when x is not 5 and x is greater than 2.', 'x = 6', ['x != 5 and x > 2', 'x > 2 and x != 5'], 'True', 'Join the two tests with and.'),
  M('Write an expression using a bitwise operator that gives 2 from 6 and 3.', '', ['6 & 3', '3 & 6'], '2', '110 AND 011 gives 010, which is 2.')],
  difficult: [
  D('Between 1 and 100', 'Read an integer. Print True if it is from 1 to 100 inclusive, otherwise print False.', [['50', 'True'], ['0', 'False'], ['100', 'True'], ['101', 'False']], 'n = int(input())\nprint(1 <= n <= 100)'),
  D('Vowel check', 'Read a lowercase letter. Print True if it is in "aeiou", otherwise False.', [['e', 'True'], ['z', 'False']], 'print(input() in "aeiou")'),
  D('Both positive', 'Read two integers (one per line). Print True if both are greater than 0, otherwise False.', [['3\n7', 'True'], ['3\n0', 'False'], ['-1\n5', 'False']], 'print(int(input()) > 0 and int(input()) > 0)')] },
7: { easy: [
  E('What type does input() return?', '', ['int', 'str', 'float', 'bool'], 1, 'input() always returns text.'),
  E('Which line reads a whole number from the user?', '', ['int(input())', 'input(int)', 'number()', 'input() + 0'], 0, 'Wrap input() in int() to convert the text.'),
  E('What does this code show?', 'name = "Ria"\nprint(f"Hi {name}")', ['Hi {name}', 'Hi Ria', 'f"Hi Ria"', 'Error'], 1, 'An f-string puts the variable value inside the braces.'),
  E('What does this code show?', 'print("5" + "5")', ['10', '55', '5 5', 'Error'], 1, '+ joins strings together.'),
  E('A user types 3 and then 4. What does a = input(), b = input(), print(a + b) show?', '', ['7', '34', '3 4', 'Error'], 1, 'Both values are strings, so + joins them.'),
  E('What does this code show?', 'x = 4\nprint(f"{x * 2}")', ['8', 'x * 2', '4 * 2', 'Error'], 0, 'f-strings evaluate expressions inside the braces.')],
  medium: [
  M('Write a statement that asks for a name with the prompt "Name: " and stores it in name.', '', ['name = input("Name: ")'], 'skip', 'input() takes the prompt text.'),
  M('Write an expression that reads a number from the user as an int.', '', ['int(input())'], 'skip', 'Wrap input() in int().'),
  M('Given city = "Pune", write an f-string that gives Hello, Pune.', 'city = "Pune"', ['f"Hello, {city}"'], '"Hello, Pune"', 'Put the variable inside braces.'),
  M('Given score = 95, write an f-string that gives Score: 95.', 'score = 95', ['f"Score: {score}"'], '"Score: 95"', 'Use {score} inside f"...".')],
  difficult: [
  D('Greeting', 'Read a name and print Hello, <name>! using the typed name.', [['Asha', 'Hello, Asha!'], ['Ravi', 'Hello, Ravi!']], 'name = input()\nprint(f"Hello, {name}!")'),
  D('Average', 'Read two integers (one per line) and print their average as a decimal number.', [['4\n6', '5.0'], ['1\n2', '1.5']], 'a = int(input())\nb = int(input())\nprint((a + b) / 2)'),
  D('Name and age line', 'Read a name and an age (one per line), then print: <name> is <age> years old.', [['Mia\n14', 'Mia is 14 years old.'], ['Leo\n21', 'Leo is 21 years old.']], 'name = input()\nage = input()\nprint(f"{name} is {age} years old.")')] }
}
Object.assign(bank, controlflow, datastructures, functionsmodules, oop, advanced, projects)   // Days 8–45: the full course; add later groups the same way
