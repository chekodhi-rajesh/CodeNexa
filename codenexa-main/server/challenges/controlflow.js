// Question bank for Days 8–13 (Control Flow).
import { E, M, D } from './helpers.js'
export const controlflow = {
8: { easy: [
  E('What does this code show?', 'x = 5\nif x > 3:\n    print("big")\nelse:\n    print("small")', ['big', 'small', 'bigsmall', 'Error'], 0, '5 > 3 is True, so the if block runs and else is skipped.'),
  E('What does this code show?', 'n = 15\nif n < 10:\n    print("A")\nelif n < 20:\n    print("B")\nelse:\n    print("C")', ['A', 'B', 'C', 'Error'], 1, 'The first True condition wins. n < 10 is False, n < 20 is True.'),
  E('What must the end of an if line be?', '', [':', '{', 'then', '()'], 0, 'Python uses a colon, and the block below is indented.'),
  E('What does this code show?', 'if 0:\n    print("yes")\nelse:\n    print("no")', ['yes', 'no', '0', 'Error'], 1, '0 counts as False.'),
  E('Which keyword tests a second condition?', '', ['elif', 'elseif', 'else if', 'otherwise'], 0, 'Python spells it elif.'),
  E('What does this code show?', 'x = 10\nif x == 10:\n    print("exact")', ['exact', '10', 'True', 'Nothing'], 0, '10 == 10 is True, so exact prints.')],
  medium: [
  M('Given n = 4, write an expression that is True when n is positive.', 'n = 4', ['n > 0'], 'True', 'Compare with > 0.'),
  M('Given a = 5 and b = 9, write an expression that is True when a is not equal to b.', 'a = 5\nb = 9', ['a != b'], 'True', '!= means not equal.'),
  M('Given x = 8, write an expression that is True when x is greater than 5 and less than 10.', 'x = 8', ['x > 5 and x < 10', '5 < x < 10'], 'True', 'Join two comparisons with and, or chain them.'),
  M('Given score = 40, write an expression that is True when score is at least 40.', 'score = 40', ['score >= 40'], 'True', 'At least means greater than or equal (>=).')],
  difficult: [
  D('Positive, negative or zero', 'Read an integer. Print Positive if it is greater than 0, Negative if it is less than 0, otherwise print Zero.', [['5', 'Positive'], ['-2', 'Negative'], ['0', 'Zero']], 'n = int(input())\nif n > 0:\n    print("Positive")\nelif n < 0:\n    print("Negative")\nelse:\n    print("Zero")'),
  D('Even or odd', 'Read an integer. Print Even if it is divisible by 2, otherwise print Odd.', [['8', 'Even'], ['7', 'Odd'], ['0', 'Even']], 'n = int(input())\nprint("Even" if n % 2 == 0 else "Odd")'),
  D('Largest of two', 'Read two integers (one per line). Print the larger number (or either if equal).', [['4\n9', '9'], ['12\n3', '12'], ['5\n5', '5']], 'a = int(input())\nb = int(input())\nprint(a if a >= b else b)')] },
9: { easy: [
  E('What does this code show?', 'n = 7\nprint("even" if n % 2 == 0 else "odd")', ['even', 'odd', '7', 'Error'], 1, '7 % 2 is 1, so the else value "odd" is used.'),
  E('What does this code show?', 'a = 5\nb = 8\nif a > 3:\n    if b > 10:\n        print("X")\n    else:\n        print("Y")', ['X', 'Y', 'XY', 'Error'], 1, 'a > 3 is True, so the inner if runs. b > 10 is False, so its else prints Y.'),
  E('What does this code show?', 'x = 10\nr = "hi" if x > 5 else "lo"\nprint(r)', ['hi', 'lo', '10', 'Error'], 0, 'x > 5 is True, so r gets "hi".'),
  E('What is a nested condition?', '', ['An if inside another if', 'Two variables with the same name', 'An if with no else', 'A loop inside a loop'], 0, 'Nested means one block placed inside another.'),
  E('What does this code show?', 'age = 16\nif age >= 18:\n    print("adult")\nelif age >= 13:\n    print("teen")\nelse:\n    print("child")', ['adult', 'teen', 'child', 'Error'], 1, '16 is not 18 or more, but it is 13 or more.'),
  E('What does this code show?', 'a, b = 4, 2\nif a > 0:\n    if b > 0:\n        print("both")', ['both', '4', '2', 'Nothing'], 0, 'Both outer and inner conditions are True.')],
  medium: [
  M('Given n = 7, write a conditional expression that gives "even" or "odd" for n.', 'n = 7', ['"even" if n % 2 == 0 else "odd"', '"odd" if n % 2 else "even"'], '"odd"', 'Form: value_if_true if condition else value_if_false.'),
  M('Given marks = 55, write a conditional expression that gives "pass" when marks >= 40, otherwise "fail".', 'marks = 55', ['"pass" if marks >= 40 else "fail"'], '"pass"', 'Put the condition in the middle.'),
  M('Given a = 3 and b = 9, write a conditional expression that gives the larger number.', 'a = 3\nb = 9', ['a if a > b else b', 'b if b > a else a', 'b if a < b else a'], '9', 'Choose a when it is bigger, otherwise b.'),
  M('Given temp = 32, write a conditional expression that gives "hot" when temp > 30, otherwise "mild".', 'temp = 32', ['"hot" if temp > 30 else "mild"'], '"hot"', 'Put "hot" before if and "mild" after else.')],
  difficult: [
  D('Age group', 'Read an age. Print Child if it is under 13, Teen if it is 13 to 19, and Adult if it is 20 or more.', [['10', 'Child'], ['13', 'Teen'], ['19', 'Teen'], ['20', 'Adult']], 'a = int(input())\nif a < 13:\n    print("Child")\nelif a < 20:\n    print("Teen")\nelse:\n    print("Adult")'),
  D('Grade letter', 'Read a score (0 to 100). Print A for 90+, B for 75–89, C for 50–74, and F for below 50.', [['92', 'A'], ['80', 'B'], ['50', 'C'], ['35', 'F']], 's = int(input())\nif s >= 90:\n    print("A")\nelif s >= 75:\n    print("B")\nelif s >= 50:\n    print("C")\nelse:\n    print("F")'),
  D('Maximum of three', 'Read three integers (one per line) and print the largest one.', [['3\n9\n5', '9'], ['10\n2\n8', '10'], ['-1\n-5\n-3', '-1']], 'a = int(input())\nb = int(input())\nc = int(input())\nif a >= b and a >= c:\n    print(a)\nelif b >= c:\n    print(b)\nelse:\n    print(c)')] },
10: { easy: [
  E('What does this code show?', 'total = 0\nfor i in range(4):\n    total += i\nprint(total)', ['4', '6', '10', '3'], 1, 'i takes 0, 1, 2, 3 and 0+1+2+3 = 6.'),
  E('What does this code show?', 'for i in range(3):\n    print(i, end=" ")', ['1 2 3', '0 1 2', '0 1 2 3', 'Error'], 1, 'range(3) gives 0, 1, 2. end=" " keeps the output on one line.'),
  E('How many times does a loop over range(5) repeat?', '', ['4', '5', '6', '0'], 1, 'It gives 5 values: 0, 1, 2, 3, 4.'),
  E('What does this code show?', 'count = 0\nfor ch in "hello":\n    count += 1\nprint(count)', ['4', '5', 'hello', 'Error'], 1, 'The loop runs once for each of the 5 letters.'),
  E('What does this code show?', 'for i in range(2, 10, 3):\n    print(i, end=" ")', ['2 5 8', '2 5 8 10', '3 6 9', '2 3 4'], 0, 'Start 2, stop before 10, step 3.'),
  E('What does this code show?', 'print(list(range(5, 2, -1)))', ['[5, 4, 3]', '[5, 4, 3, 2]', '[2, 3, 4, 5]', '[]'], 0, 'Negative step -1 counts down and stops before 2.')],
  medium: [
  M('Write the loop header that repeats 5 times using range().', '', ['for i in range(5):', 'for n in range(5):', 'for _ in range(5):'], 'skip', 'for variable in range(5): followed by an indented block.'),
  M('Write an expression using range() that starts at 1 and stops before 6.', '', ['range(1, 6)'], 'range(1, 6)', 'The stop value is not included.'),
  M('Given nums = [4, 5, 6], write an expression for the sum of the numbers.', 'nums = [4, 5, 6]', ['sum(nums)'], '15', 'sum() adds every item.'),
  M('Write an expression using list() and range() that gives [0, 2, 4, 6].', '', ['list(range(0, 7, 2))', 'list(range(0, 8, 2))'], '[0, 2, 4, 6]', 'Step 2 skips odd numbers.')],
  difficult: [
  D('Count up', 'Read an integer n. Print the numbers from 1 to n, each on its own line.', [['3', '1\n2\n3'], ['1', '1'], ['5', '1\n2\n3\n4\n5']], 'n = int(input())\nfor i in range(1, n + 1):\n    print(i)'),
  D('Sum from 1 to n', 'Read a positive integer n and print the sum of all integers from 1 to n.', [['4', '10'], ['1', '1'], ['10', '55']], 'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)'),
  D('Even numbers up to n', 'Read n. Print all even numbers from 2 to n inclusive, each on its own line.', [['6', '2\n4\n6'], ['5', '2\n4']], 'n = int(input())\nfor i in range(2, n + 1, 2):\n    print(i)')] },
11: { easy: [
  E('What does this code show?', 'n = 3\nwhile n > 0:\n    n -= 1\nprint(n)', ['3', '0', '-1', 'Error'], 1, 'The loop stops as soon as n is no longer greater than 0.'),
  E('What does this code show?', 'i = 0\nwhile i < 3:\n    print(i, end=" ")\n    i += 1', ['0 1 2', '1 2 3', '0 1 2 3', 'Error'], 0, 'i goes 0, 1, 2 and the loop stops when i reaches 3.'),
  E('What happens if a while condition never becomes False?', '', ['It runs forever', 'It runs once', 'Python skips it', 'It raises SyntaxError'], 0, 'That is an infinite loop. Make sure something inside changes the condition.'),
  E('What does this code show?', 'total = 0\nwhile total < 10:\n    total += 4\nprint(total)', ['10', '12', '8', '4'], 1, 'total goes 0, 4, 8, 12 and then 12 < 10 is False.'),
  E('When is a while loop a better choice than for?', '', ['When you do not know how many repeats are needed', 'When looping over range()', 'When printing text', 'Never'], 0, 'while repeats until a condition changes.'),
  E('What does this code show?', 'n = 1\nwhile n < 8:\n    n *= 2\nprint(n)', ['4', '8', '16', '2'], 1, 'n doubles: 1 -> 2 -> 4 -> 8, then stops.')],
  medium: [
  M('Write the while loop header that keeps looping while n is greater than 0.', '', ['while n > 0:'], 'skip', 'while condition: followed by an indented block.'),
  M('Given n = 5, write a statement that decreases n by 1.', 'n = 5', ['n -= 1', 'n = n - 1'], 'var:n == 4', 'Use -= or n = n - 1.'),
  M('Given count = 0, write a statement that increases count by 1.', 'count = 0', ['count += 1', 'count = count + 1'], 'var:count == 1', 'Use += or count = count + 1.'),
  M('Given x = 2, write a statement that doubles x using *=. ', 'x = 2', ['x *= 2'], 'var:x == 4', '*= multiplies and stores back into x.')],
  difficult: [
  D('Sum of digits', 'Read a positive integer. Print the sum of its digits.', [['123', '6'], ['9', '9'], ['1000', '1'], ['4057', '16']], 'n = int(input())\ntotal = 0\nwhile n > 0:\n    total += n % 10\n    n //= 10\nprint(total)'),
  D('Countdown', 'Read a positive integer n and print from n down to 1, each on its own line.', [['3', '3\n2\n1'], ['1', '1']], 'n = int(input())\nwhile n >= 1:\n    print(n)\n    n -= 1'),
  D('Powers of two', 'Read an integer limit >= 1. Print powers of 2 (1, 2, 4, ...) while the value is <= limit, each on its own line.', [['10', '1\n2\n4\n8'], ['1', '1']], 'limit = int(input())\np = 1\nwhile p <= limit:\n    print(p)\n    p *= 2')] },
12: { easy: [
  E('What does this code show?', 'for i in range(5):\n    if i == 3:\n        break\n    print(i, end=" ")', ['0 1 2', '0 1 2 3', '0 1 2 3 4', '3'], 0, 'break stops the loop when i is 3, before it prints.'),
  E('What does this code show?', 'for i in range(4):\n    if i == 2:\n        continue\n    print(i, end=" ")', ['0 1 3', '0 1', '0 1 2 3', '1 3'], 0, 'continue skips only the round where i is 2.'),
  E('What does pass do?', '', ['Nothing. It is a placeholder', 'Stops the loop', 'Skips to the next loop round', 'Exits the program'], 0, 'pass fills a block that must exist but has no code yet.'),
  E('What does this code show?', 'count = 0\nfor i in range(3):\n    for j in range(2):\n        count += 1\nprint(count)', ['5', '6', '3', '2'], 1, 'The inner loop runs 2 times for each of the 3 outer rounds: 3 × 2 = 6.'),
  E('Which statement skips the rest of the current loop round?', '', ['continue', 'break', 'pass', 'skip'], 0, 'continue jumps straight to the next round.'),
  E('What does this code show?', 'for ch in "ab":\n    if ch == "b":\n        break\n    print(ch)', ['a', 'b', 'ab', 'Nothing'], 0, 'break runs when ch is "b", so only a prints.')],
  medium: [
  M('Write the statement that stops a loop immediately.', '', ['break'], 'skip', 'break leaves the loop.'),
  M('Write the statement that jumps to the next round of the loop.', '', ['continue'], 'skip', 'continue skips the rest of this round.'),
  M('Given i = 4, write an expression that is True when i is a multiple of 2.', 'i = 4', ['i % 2 == 0'], 'True', 'A multiple of 2 leaves remainder 0.'),
  M('Write the placeholder statement that does nothing inside an empty block.', '', ['pass'], 'skip', 'pass is Python’s no-op placeholder.')],
  difficult: [
  D('Skip multiples of 3', 'Read an integer n. Print the numbers from 1 to n, each on its own line, but skip every multiple of 3.', [['7', '1\n2\n4\n5\n7'], ['2', '1\n2'], ['3', '1\n2']], 'n = int(input())\nfor i in range(1, n + 1):\n    if i % 3 == 0:\n        continue\n    print(i)'),
  D('Stop at zero', 'Read space-separated integers. Print each number on its own line until 0 appears (do not print 0 or anything after it).', [['4 7 0 9', '4\n7'], ['0 5', ''], ['1 2 3', '1\n2\n3']], 'for x in input().split():\n    if int(x) == 0:\n        break\n    print(x)'),
  D('Multiplication grid', 'Read n. Print an n-by-n grid where row r, column c is r * c (1-based), separated by spaces.', [['2', '1 2\n2 4'], ['3', '1 2 3\n2 4 6\n3 6 9']], 'n = int(input())\nfor r in range(1, n + 1):\n    print(" ".join(str(r * c) for c in range(1, n + 1)))')] },
13: { easy: [
  E('What does this code show?', 'print("*" * 4)', ['***', '****', '*4', 'Error'], 1, 'A string times a number repeats the string.'),
  E('What does this code show?', 'total = 0\nfor i in range(1, 6):\n    total += i\nprint(total)', ['10', '15', '21', '5'], 1, '1 + 2 + 3 + 4 + 5 = 15.'),
  E('What does this code show?', 'for i in range(1, 4):\n    print("#" * i, end=" ")', ['# ## ###', '### ## #', '#', '###'], 0, 'Each round prints one more # than the last.'),
  E('To print a triangle of stars, which idea helps most?', '', ['A loop that prints "*" * row', 'A single print', 'A while True loop with no break', 'An if with no else'], 0, 'Loop over the rows and repeat the star by the row number.'),
  E('What does this code show?', 'for i in range(1, 6):\n    if i % 2 == 0:\n        continue\n    print(i, end=" ")', ['1 3 5', '2 4', '1 2 3 4 5', '1 3'], 0, 'Even numbers are skipped, so only the odd ones print.'),
  E('What does this code show?', 'for i in range(3, 0, -1):\n    print("*" * i, end=" ")', ['*** ** *', '* ** ***', '***', '*'], 0, 'i counts down 3, 2, 1.')],
  medium: [
  M('Write an expression that repeats "ab" three times.', '', ['"ab" * 3', '3 * "ab"'], '"ababab"', 'Multiply the string by 3.'),
  M('Given i = 3, write an expression that gives a row of i stars.', 'i = 3', ['"*" * i', 'i * "*"'], '"***"', 'Repeat "*" i times.'),
  M('Given n = 6, write an expression that is True when n is divisible by 3.', 'n = 6', ['n % 3 == 0'], 'True', 'Divisible means the remainder is 0.'),
  M('Given n = 15, write an expression that is True when n is divisible by both 3 and 5.', 'n = 15', ['n % 3 == 0 and n % 5 == 0', 'n % 15 == 0'], 'True', 'Check both remainders are 0.')],
  difficult: [
  D('Star triangle', 'Read an integer n. Print a right triangle of stars with n rows. Row 1 has one star, row 2 has two, and so on.', [['3', '*\n**\n***'], ['1', '*'], ['4', '*\n**\n***\n****']], 'n = int(input())\nfor i in range(1, n + 1):\n    print("*" * i)'),
  D('FizzBuzz', 'Read n. For every number from 1 to n print the number, but print Fizz for multiples of 3, Buzz for multiples of 5 and FizzBuzz for multiples of both.', [['5', '1\n2\nFizz\n4\nBuzz'], ['15', '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz']], 'n = int(input())\nfor i in range(1, n + 1):\n    if i % 15 == 0:\n        print("FizzBuzz")\n    elif i % 3 == 0:\n        print("Fizz")\n    elif i % 5 == 0:\n        print("Buzz")\n    else:\n        print(i)'),
  D('Inverted triangle', 'Read an integer n. Print an inverted triangle of stars starting with n stars on row 1 down to 1 star on the last row.', [['3', '***\n**\n*'], ['1', '*']], 'n = int(input())\nfor i in range(n, 0, -1):\n    print("*" * i)')] }
}
