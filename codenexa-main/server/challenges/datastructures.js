// Question bank for Days 14–21 (Data Structures).
import { E, M, D } from './helpers.js'
const T = (n) => `<class '${n}'>`
export const datastructures = {
14: { easy: [
  E('What does this code show?', 'print("Python"[0])', ['P', 'y', 'n', 'Python'], 0, 'Indexes start at 0, so [0] is the first character.'),
  E('What does this code show?', 'print("Python"[-1])', ['P', 'n', 'o', 'Error'], 1, 'A negative index counts from the end. -1 is the last character.'),
  E('What does this code show?', 'print("Python"[1:4])', ['Pyt', 'yth', 'ytho', 'tho'], 1, 'A slice starts at index 1 and stops before index 4.'),
  E('What does this code show?', 'print("hello"[::-1])', ['hello', 'olleh', 'hell', 'Error'], 1, 'A step of -1 walks backwards through the text.'),
  E('What happens when you run s = "cat" and then s[0] = "b"?', '', ['s becomes "bat"', 'A TypeError: strings cannot be changed in place', 's becomes "b"', 'Nothing happens'], 1, 'Strings are immutable. Build a new string instead.'),
  E('What does this code show?', 'print("abcdef"[::2])', ['ace', 'bdf', 'abc', 'fedcba'], 0, 'Step 2 picks every second character starting from index 0.')],
  medium: [
  M('Given word = "Python", write an expression for its first letter.', 'word = "Python"', ['word[0]'], '"P"', 'Index 0 is the first character.'),
  M('Given word = "Python", write an expression for its last letter.', 'word = "Python"', ['word[-1]', 'word[len(word) - 1]', 'word[5]'], '"n"', '-1 counts from the end.'),
  M('Given word = "Python", write a slice that gives "yth".', 'word = "Python"', ['word[1:4]'], '"yth"', 'Start at 1 and stop before 4.'),
  M('Given word = "Python", write a slice that reverses the string.', 'word = "Python"', ['word[::-1]'], '"nohtyP"', 'Step -1 reverses a sequence.')],
  difficult: [
  D('First, last and reversed', 'Read a word. Print its first letter, its last letter, then the word reversed, each on its own line.', [['Python', 'P\nn\nnohtyP'], ['a', 'a\na\na'], ['code', 'c\ne\nedoc']], 'w = input()\nprint(w[0])\nprint(w[-1])\nprint(w[::-1])'),
  D('Palindrome check', 'Read a lowercase word. Print True if it reads the same forwards and backwards, otherwise False.', [['level', 'True'], ['code', 'False']], 'w = input()\nprint(w == w[::-1])'),
  D('Middle slice', 'Read a string of at least 2 characters. Print the string without its first and last characters.', [['Python', 'ytho'], ['ab', '']], 's = input()\nprint(s[1:-1])')] },
15: { easy: [
  E('What does this code show?', 'print("hello".upper())', ['hello', 'HELLO', 'Hello', 'Error'], 1, 'upper() returns the text in capital letters.'),
  E('What does this code show?', 'print("a-b-c".split("-"))', [`['a', 'b', 'c']`, 'a b c', `['a-b-c']`, 'Error'], 0, 'split() cuts the text at each separator and returns a list.'),
  E('What does this code show?', 'print("I like tea".replace("tea", "milk"))', ['I like tea', 'I like milk', 'milk', 'Error'], 1, 'replace() swaps the old text for the new text.'),
  E('What does this code show?', 'x = 3.14159\nprint(f"{x:.2f}")', ['3.14', '3.1', '3.142', 'Error'], 0, ':.2f shows 2 digits after the decimal point.'),
  E('What does this code show?', 'print("  hi  ".strip())', ['hi', '  hi  ', 'hi  ', 'Error'], 0, 'strip() removes spaces from both ends.'),
  E('What does this code show?', 'print("-".join(["x", "y"]))', ['x-y', 'xy', `['x-y']`, 'Error'], 0, 'join() combines a list of strings using "-" between them.')],
  medium: [
  M('Given text = "hello", write an expression that gives "HELLO".', 'text = "hello"', ['text.upper()'], '"HELLO"', 'Use the upper() method.'),
  M('Given text = "red,green,blue", write an expression that splits it at the commas.', 'text = "red,green,blue"', ['text.split(",")'], `['red', 'green', 'blue']`, 'split() takes the separator.'),
  M('Given name = "Ria", write an f-string that gives Hello, Ria!', 'name = "Ria"', ['f"Hello, {name}!"'], '"Hello, Ria!"', 'Put the variable inside braces.'),
  M('Given words = ["a", "b", "c"], write an expression that joins them with "-".', 'words = ["a", "b", "c"]', ['"-".join(words)'], '"a-b-c"', 'Call join() on the separator string.')],
  difficult: [
  D('Shout and count', 'Read a sentence. Print it in upper case, then print how many characters it has (spaces included).', [['hello world', 'HELLO WORLD\n11'], ['Hi', 'HI\n2'], ['a b', 'A B\n3']], 's = input()\nprint(s.upper())\nprint(len(s))'),
  D('Word count', 'Read a sentence and print how many words it has (split on whitespace).', [['one two three', '3'], ['hello', '1']], 'print(len(input().split()))'),
  D('Clean and replace', 'Read a sentence. Strip outer spaces, convert to lowercase, and replace spaces with hyphens (-).', [['  Hello World  ', 'hello-world'], ['Python Rocks', 'python-rocks']], 'print(input().strip().lower().replace(" ", "-"))')] },
16: { easy: [
  E('What does this code show?', 'nums = [3, 1, 2]\nnums.append(4)\nprint(len(nums))', ['3', '4', '5', 'Error'], 1, 'append() adds one item to the end, so the list has 4 items.'),
  E('What does this code show?', 'nums = [3, 1, 2]\nnums.sort()\nprint(nums)', ['[1, 2, 3]', '[3, 2, 1]', '[3, 1, 2]', 'None'], 0, 'sort() puts the list in order, changing it in place.'),
  E('What does this code show?', 'nums = [1, 2, 3]\nprint(nums.pop())', ['1', '2', '3', '[1, 2]'], 2, 'pop() removes and returns the last item.'),
  E('What does this code show?', 'nums = [4, 5, 6]\nprint(nums[-1])', ['4', '5', '6', 'Error'], 2, '-1 is the last item.'),
  E('What does this code show?', 'print(sum([10, 20, 30]))', ['30', '60', '6', 'Error'], 1, 'sum() adds all the numbers.'),
  E('What does this code show?', 'a = [1, 2]\na.insert(0, 9)\nprint(a)', ['[9, 1, 2]', '[1, 2, 9]', '[9, 2]', 'Error'], 0, 'insert(0, 9) places 9 at index 0.')],
  medium: [
  M('Given nums = [4, 5, 6], write a statement that adds 7 to the end.', 'nums = [4, 5, 6]', ['nums.append(7)'], 'var:nums == [4, 5, 6, 7]', 'append() adds to the end.'),
  M('Given nums = [3, 1, 2], write an expression for the largest value.', 'nums = [3, 1, 2]', ['max(nums)'], '3', 'max() finds the biggest item.'),
  M('Given nums = [3, 1, 2], write an expression that gives a new sorted list.', 'nums = [3, 1, 2]', ['sorted(nums)'], '[1, 2, 3]', 'sorted() returns a new list and leaves nums unchanged.'),
  M('Given fruits = ["a", "b", "c"], write a statement that removes "b".', 'fruits = ["a", "b", "c"]', ['fruits.remove("b")'], 'var:fruits == ["a", "c"]', 'remove() deletes the first matching item.')],
  difficult: [
  D('Largest, smallest and total', 'Read three integers (one per line) into a list. Print the largest, the smallest and the total, each on its own line.', [['3\n9\n4', '9\n3\n16'], ['5\n5\n5', '5\n5\n15'], ['-1\n0\n1', '1\n-1\n0']], 'nums = [int(input()), int(input()), int(input())]\nprint(max(nums))\nprint(min(nums))\nprint(sum(nums))'),
  D('Sort numbers', 'Read a line of space-separated integers and print them as a sorted list (smallest to largest).', [['4 1 3 2', '[1, 2, 3, 4]'], ['9 5', '[5, 9]']], 'nums = [int(x) for x in input().split()]\nprint(sorted(nums))'),
  D('Reverse list', 'Read a line of words separated by spaces and print them in reverse order as a list.', [['one two three', "['three', 'two', 'one']"], ['hi', "['hi']"]], 'words = input().split()\nprint(words[::-1])')] },
17: { easy: [
  E('What does this code show?', 'grid = [[1, 2], [3, 4]]\nprint(grid[1][0])', ['1', '2', '3', '4'], 2, 'grid[1] is [3, 4] and [0] of that is 3.'),
  E('What does this code show?', 'print([n * 2 for n in range(3)])', ['[0, 2, 4]', '[2, 4, 6]', '[0, 1, 2]', 'Error'], 0, 'n takes 0, 1, 2 and each is doubled.'),
  E('What does this code show?', 'print([n for n in range(6) if n % 2 == 0])', ['[0, 2, 4]', '[1, 3, 5]', '[0, 1, 2]', '[2, 4]'], 0, 'The if keeps only the even numbers.'),
  E('What does this code show?', 'grid = [[1, 2], [3, 4]]\nprint(len(grid))', ['1', '2', '4', 'Error'], 1, 'The outer list holds 2 rows.'),
  E('What does this code show?', 'rows = [[1, 2], [3, 4]]\nprint(sum(rows[0]))', ['1', '3', '7', '10'], 1, 'rows[0] is [1, 2] and its sum is 3.'),
  E('What does this code show?', 'print([ch.upper() for ch in "hi"])', [`['H', 'I']`, `['h', 'i']`, 'HI', 'Error'], 0, 'The comprehension converts each character to uppercase.')],
  medium: [
  M('Write a list comprehension that gives the squares of 1, 2 and 3 using range.', '', ['[n * n for n in range(1, 4)]', '[n ** 2 for n in range(1, 4)]', '[i * i for i in range(1, 4)]', '[i ** 2 for i in range(1, 4)]', '[x * x for x in range(1, 4)]', '[x ** 2 for x in range(1, 4)]'], '[1, 4, 9]', 'Form: [expression for item in sequence].'),
  M('Given grid = [[1, 2], [3, 4]], write an expression for the number 4.', 'grid = [[1, 2], [3, 4]]', ['grid[1][1]', 'grid[-1][-1]'], '4', 'Pick the row first, then the column.'),
  M('Given nums = [1, 2, 3, 4], write a list comprehension of only the even numbers.', 'nums = [1, 2, 3, 4]', ['[n for n in nums if n % 2 == 0]', '[x for x in nums if x % 2 == 0]', '[i for i in nums if i % 2 == 0]'], '[2, 4]', 'Add if to the end of the comprehension.'),
  M('Given grid = [[1, 2], [3, 4]], write an expression for the sum of the first row.', 'grid = [[1, 2], [3, 4]]', ['sum(grid[0])'], '3', 'grid[0] is the first row.')],
  difficult: [
  D('Squares', 'Read an integer n. Print a list of the squares of the numbers from 1 to n.', [['3', '[1, 4, 9]'], ['1', '[1]'], ['5', '[1, 4, 9, 16, 25]']], 'n = int(input())\nprint([i * i for i in range(1, n + 1)])'),
  D('Even numbers', 'Read an integer n. Print a list of only the even numbers from 1 to n.', [['6', '[2, 4, 6]'], ['1', '[]'], ['9', '[2, 4, 6, 8]']], 'n = int(input())\nprint([i for i in range(1, n + 1) if i % 2 == 0])'),
  D('Word lengths', 'Read a line of words and print a list of each word\'s length.', [['hi python', '[2, 6]'], ['a bb ccc', '[1, 2, 3]']], 'print([len(w) for w in input().split()])')] },
18: { easy: [
  E('What does this code show?', 't = (10, 20, 30)\nprint(t[1])', ['10', '20', '30', 'Error'], 1, 'Tuples are indexed like lists, starting at 0.'),
  E('What does this code show?', 'a, b = (1, 2)\nprint(b)', ['1', '2', '(1, 2)', 'Error'], 1, 'Unpacking gives a the first value and b the second.'),
  E('What happens when you run t = (1, 2) and then t[0] = 5?', '', ['t becomes (5, 2)', 'A TypeError: tuples cannot be changed', 't becomes (5,)', 'Nothing happens'], 1, 'Tuples are immutable.'),
  E('What does this code show?', 'print(type((5,)))', [T('int'), T('tuple'), T('list'), T('str')], 1, 'The comma makes it a tuple. (5) alone would just be the number 5.'),
  E('What does this code show?', 't = (1, 2, 2, 3)\nprint(t.count(2))', ['1', '2', '3', '4'], 1, 'count() says how many times a value appears.'),
  E('What does this code show?', 't = (4, 8, 12)\nprint(t.index(8))', ['0', '1', '2', '8'], 1, 'index(8) returns the position of 8, which is 1.')],
  medium: [
  M('Write a tuple containing the numbers 1, 2 and 3.', '', ['(1, 2, 3)'], '(1, 2, 3)', 'Use round brackets and commas.'),
  M('Given t = (7, 8, 9), write an expression for its last item.', 't = (7, 8, 9)', ['t[-1]', 't[2]'], '9', 'Index with -1 for the last item.'),
  M('Given point = (3, 4), write a statement that unpacks it into x and y.', 'point = (3, 4)', ['x, y = point', '(x, y) = point'], 'var:x == 3 and y == 4', 'Put as many names on the left as there are items.'),
  M('Write a single-item tuple containing the number 7.', '', ['(7,)'], '(7,)', 'A single-item tuple requires a trailing comma.')],
  difficult: [
  D('Tuple of two numbers', 'Read two integers (one per line). Store them in a tuple and print the tuple.', [['3\n4', '(3, 4)'], ['-1\n0', '(-1, 0)']], 'a = int(input())\nb = int(input())\nprint((a, b))'),
  D('Swap via tuple', 'Read two words (one per line), pack into a tuple, unpack in reverse order, and print them separated by a space.', [['hi\nbye', 'bye hi'], ['red\nblue', 'blue red']], 'pair = (input(), input())\nb, a = pair[1], pair[0]\nprint(b, a)'),
  D('Count in tuple', 'Read a line of space-separated integers into a tuple, then read a target integer and print how many times it appears.', [['1 2 2 3\n2', '2'], ['5 6 7\n9', '0']], 't = tuple(int(x) for x in input().split())\ntarget = int(input())\nprint(t.count(target))')] },
19: { easy: [
  E('What does this code show?', 'print(len({1, 2, 2, 3}))', ['2', '3', '4', 'Error'], 1, 'A set keeps each value only once.'),
  E('What does this code show?', 'print({1, 2, 3} & {2, 3, 4})', ['{2, 3}', '{1, 2, 3, 4}', '{1}', '{4}'], 0, '& keeps only the items found in both sets.'),
  E('What does this code show?', 'print({1, 2, 3} | {3, 4})', ['{3}', '{1, 2, 3, 4}', '{1, 2, 3, 3, 4}', 'Error'], 1, '| joins both sets and drops duplicates.'),
  E('What does this code show?', 'print(set([5, 5, 5]))', ['{5}', '{5, 5, 5}', '[5]', '5'], 0, 'Converting to a set removes duplicates.'),
  E('How do you create an empty set?', '', ['set()', '{}', '[]', '()'], 0, '{} makes an empty dictionary, so use set().'),
  E('What does this code show?', 'print({1, 2, 3} - {2})', ['{1, 3}', '{2}', '{1, 2, 3}', 'Error'], 0, '- computes set difference, removing 2.')],
  medium: [
  M('Given nums = [1, 2, 2, 3], write an expression that removes the duplicates.', 'nums = [1, 2, 2, 3]', ['set(nums)'], '{1, 2, 3}', 'set() keeps unique values.'),
  M('Given a = {1, 2, 3} and b = {3, 4}, write an expression for the items in both sets.', 'a = {1, 2, 3}\nb = {3, 4}', ['a & b', 'b & a', 'a.intersection(b)'], '{3}', '& is the intersection.'),
  M('Given s = {1, 2}, write a statement that adds 5 to the set.', 's = {1, 2}', ['s.add(5)'], 'var:s == {1, 2, 5}', 'add() puts one item in the set.'),
  M('Given a = {1, 2} and b = {2, 3}, write an expression for the union of a and b.', 'a = {1, 2}\nb = {2, 3}', ['a | b', 'b | a', 'a.union(b)'], '{1, 2, 3}', '| joins both sets.')],
  difficult: [
  D('Different numbers', 'Read a line of integers separated by spaces. Print how many different numbers it contains.', [['1 2 2 3', '3'], ['5 5 5', '1'], ['7', '1'], ['1 2 3 4', '4']], 'nums = [int(x) for x in input().split()]\nprint(len(set(nums)))'),
  D('Common numbers', 'Read two lines of space-separated integers. Print a sorted list of numbers that appear in both lines.', [['1 2 3\n2 3 4', '[2, 3]'], ['1 2\n3 4', '[]']], 'a = {int(x) for x in input().split()}\nb = {int(x) for x in input().split()}\nprint(sorted(a & b))'),
  D('Unique letters', 'Read a word and print how many unique letters it has.', [['banana', '3'], ['code', '4']], 'print(len(set(input())))')] },
20: { easy: [
  E('What does this code show?', 'd = {"a": 1, "b": 2}\nprint(d["b"])', ['1', '2', 'b', 'Error'], 1, 'Look up a value with its key.'),
  E('What does this code show?', 'd = {"a": 1}\nprint(d.get("z", 0))', ['None', '0', 'z', 'Error'], 1, 'get() returns the default when the key is missing.'),
  E('What does this code show?', 'd = {"a": 1}\nd["b"] = 2\nprint(len(d))', ['1', '2', '3', 'Error'], 1, 'Assigning to a new key adds a pair.'),
  E('What does this code show?', 'd = {"a": 1, "b": 2}\nprint(list(d.keys()))', [`['a', 'b']`, '[1, 2]', `('a', 'b')`, 'Error'], 0, 'keys() gives the keys.'),
  E('What happens when you run d = {"a": 1} and then print(d["z"])?', '', ['It prints None', 'A KeyError because the key does not exist', 'It prints 0', 'It prints z'], 1, 'Use get() if the key might be missing.'),
  E('What does this code show?', 'd = {"x": 10, "y": 20}\nprint("x" in d)', ['True', 'False', '10', 'Error'], 0, 'in checks whether a key exists in the dictionary.')],
  medium: [
  M('Given d = {"a": 1, "b": 2}, write an expression for the value of "b".', 'd = {"a": 1, "b": 2}', ['d["b"]', 'd.get("b")'], '2', 'Use the key in square brackets.'),
  M('Given d = {"a": 1}, write a statement that adds the key "c" with the value 3.', 'd = {"a": 1}', ['d["c"] = 3'], 'var:d == {"a": 1, "c": 3}', 'Assign to a new key.'),
  M('Given d = {"a": 1}, write an expression that gives 0 when the key "z" is missing.', 'd = {"a": 1}', ['d.get("z", 0)'], '0', 'get() takes a default value.'),
  M('Given d = {"a": 1, "b": 2}, write an expression for the sum of its values.', 'd = {"a": 1, "b": 2}', ['sum(d.values())'], '3', 'values() gives all the values.')],
  difficult: [
  D('Student dictionary', 'Read a name and an age (one per line). Store them in a dictionary with the keys "name" and "age", then print the dictionary.', [['Asha\n15', "{'name': 'Asha', 'age': 15}"], ['Ravi\n20', "{'name': 'Ravi', 'age': 20}"]], 'name = input()\nage = int(input())\nprint({"name": name, "age": age})'),
  D('Word counter', 'Read a line of words separated by spaces. For each different word, in order of first appearance, print the word and how many times it appears, like: to 2', [['a b a', 'a 2\nb 1'], ['x', 'x 1'], ['to be or not to be', 'to 2\nbe 2\nor 1\nnot 1']], 'counts = {}\nfor w in input().split():\n    counts[w] = counts.get(w, 0) + 1\nfor w, c in counts.items():\n    print(w, c)'),
  D('Character frequency', 'Read a word and print how many times each character appears in order of first appearance as: ch count', [['aba', 'a 2\nb 1'], ['hi', 'h 1\ni 1']], 'counts = {}\nfor ch in input():\n    counts[ch] = counts.get(ch, 0) + 1\nfor ch, c in counts.items():\n    print(ch, c)')] },
21: { easy: [
  E('What does this code show?', 'data = {"fruits": ["apple", "kiwi"]}\nprint(data["fruits"][0])', ['apple', 'kiwi', 'fruits', 'Error'], 0, 'First the key, then the list index.'),
  E('What does this code show?', 's = [{"n": "A", "m": 5}, {"n": "B", "m": 7}]\nprint(s[1]["m"])', ['5', '7', 'B', 'Error'], 1, 's[1] is the second dictionary, and its "m" is 7.'),
  E('What does this code show?', 'pts = [(1, 2), (3, 4)]\nprint(pts[1][0])', ['1', '2', '3', '4'], 2, 'pts[1] is (3, 4) and [0] of that is 3.'),
  E('What does this code show?', 'd = {"a": [1, 2, 3]}\nprint(len(d["a"]))', ['1', '3', 'a', 'Error'], 1, 'd["a"] is a list with 3 items.'),
  E('Which structure is best for storing unique usernames?', '', ['A set', 'A tuple', 'A string', 'A nested list'], 0, 'A set never keeps duplicates.'),
  E('Which structure cannot be changed after it is created?', '', ['Tuple', 'List', 'Set', 'Dictionary'], 0, 'Tuples are immutable.')],
  medium: [
  M('Given data = {"nums": [4, 5, 6]}, write an expression for the number 5.', 'data = {"nums": [4, 5, 6]}', ['data["nums"][1]'], '5', 'Key first, then index.'),
  M('Given students = [{"name": "Asha"}, {"name": "Ravi"}], write an expression for "Ravi".', 'students = [{"name": "Asha"}, {"name": "Ravi"}]', ['students[1]["name"]', 'students[-1]["name"]'], '"Ravi"', 'Index the list, then use the key.'),
  M('Given d = {"a": [1, 2], "b": [3]}, write an expression for how many items are in the list "a".', 'd = {"a": [1, 2], "b": [3]}', ['len(d["a"])'], '2', 'Use len() on the inner list.'),
  M('Given pairs = [(1, "a"), (2, "b")], write an expression for the second letter.', 'pairs = [(1, "a"), (2, "b")]', ['pairs[1][1]'], '"b"', 'Second pair, second item.')],
  difficult: [
  D('Top scorer', 'Read an integer n, then n lines each holding a name and a mark separated by a space. Print the name with the highest mark. There are no ties.', [['3\nAsha 80\nRavi 90\nMeena 70', 'Ravi'], ['1\nZed 5', 'Zed'], ['2\nA 50\nB 40', 'A']], 'n = int(input())\nbest = None\nbest_mark = -1\nfor _ in range(n):\n    name, mark = input().split()\n    mark = int(mark)\n    if mark > best_mark:\n        best, best_mark = name, mark\nprint(best)'),
  D('Sorted unique numbers', 'Read a line of integers separated by spaces. Print the sorted list of the different numbers.', [['3 1 2 3 1', '[1, 2, 3]'], ['5', '[5]'], ['9 8 9', '[8, 9]']], 'nums = [int(x) for x in input().split()]\nprint(sorted(set(nums)))'),
  D('Group scores', 'Read n, then n lines of "team score". Print the total score for each team in alphabetical order as: team total', [['3\nred 10\nblue 5\nred 7', 'blue 5\nred 17'], ['2\na 1\nb 2', 'a 1\nb 2']], 'totals = {}\nfor _ in range(int(input())):\n    team, pts = input().split()\n    totals[team] = totals.get(team, 0) + int(pts)\nfor team in sorted(totals):\n    print(team, totals[team])')] }
}
