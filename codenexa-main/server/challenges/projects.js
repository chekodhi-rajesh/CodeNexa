// Question bank for Days 41–45 (Projects and the Final Challenge).
import { E, M, D } from './helpers.js'
export const projects = {
41: { easy: [
  E('What does this code show?', 'import random\nn = random.randint(1, 6)\nprint(1 <= n <= 6)', ['True', 'False', '6', 'Error'], 0, 'randint(1, 6) always gives a whole number from 1 to 6, including both ends.'),
  E('What does this code show?', 'def check(s, g):\n    return "Too low" if g < s else "Too high" if g > s else "Correct"\nprint(check(5, 8))', ['Too low', 'Too high', 'Correct', 'Error'], 1, '8 is greater than the secret 5.'),
  E('Which loop is best for repeating until the player guesses correctly?', '', ['while', 'for over range(10)', 'if', 'def'], 0, 'You do not know how many guesses it will take.'),
  E('What does this code show?', 'print("5".isdigit(), "x".isdigit())', ['True False', 'False True', 'True True', 'Error'], 0, 'isdigit() checks that the text is only digits.'),
  E('What should the game do if the player types text instead of a number?', '', ['Catch the error or check isdigit() and ask again', 'Crash', 'Ignore the program', 'Print the secret'], 0, 'Always validate input before using int().'),
  E('What does random.choice(["a", "b"]) return?', '', ['Either "a" or "b" picked at random', 'Both items in a list', 'Always "a"', 'An index number'], 0, 'choice() picks one random element from a sequence.')],
  medium: [
  M('Write an expression that gives a random whole number from 1 to 100 (random is already imported).', 'import random', ['random.randint(1, 100)'], 'skip', 'randint includes both ends.'),
  M('Given guess = "7", write an expression that is True when guess is made only of digits.', 'guess = "7"', ['guess.isdigit()'], 'True', 'Strings have an isdigit() method.'),
  M('Given tries = 0, write a statement that adds 1 to tries.', 'tries = 0', ['tries += 1', 'tries = tries + 1'], 'var:tries == 1', 'Count each guess.'),
  M('Given secret = 10 and guess = 10, write an expression that is True when the guess matches.', 'secret = 10\nguess = 10', ['guess == secret', 'secret == guess'], 'True', 'Compare with ==.')],
  difficult: [
  D('Hot or cold hints', 'Read a secret number, then a line of guesses separated by spaces. For each guess print Too low, Too high or Correct. Stop after the first Correct.', [['7\n3 9 7 5', 'Too low\nToo high\nCorrect'], ['5\n5', 'Correct'], ['4\n1 2', 'Too low\nToo low']], 'secret = int(input())\nfor g in [int(x) for x in input().split()]:\n    if g < secret:\n        print("Too low")\n    elif g > secret:\n        print("Too high")\n    else:\n        print("Correct")\n        break'),
  D('Count the tries', 'Read a secret number, then a line of guesses separated by spaces. Print how many guesses it took to reach the secret, or Not found if it was never guessed.', [['7\n3 9 7 5', '3'], ['5\n1 2 3', 'Not found'], ['2\n2', '1']], 'secret = int(input())\nguesses = [int(x) for x in input().split()]\nif secret in guesses:\n    print(guesses.index(secret) + 1)\nelse:\n    print("Not found")'),
  D('Closest guess', 'Read a secret number, then a line of space-separated guesses. Print the guess closest to the secret (if tied, the first one).', [['10\n3 12 8', '12'], ['5\n1 9', '1']], 'secret = int(input())\nguesses = [int(x) for x in input().split()]\nprint(min(guesses, key=lambda g: abs(g - secret)))')] },
42: { easy: [
  E('What does this code show?', 's = {"A": 1}\ns["B"] = 2\nprint(len(s))', ['1', '2', '3', 'Error'], 1, 'Adding a new key adds a student.'),
  E('What does this code show?', 's = {"A": 80, "B": 60}\nprint(sum(s.values()) / len(s))', ['70', '70.0', '140', 'Error'], 1, '/ always gives a float: 140 / 2 = 70.0.'),
  E('What does this code show?', 's = {"A": 80, "B": 90}\nprint(max(s, key=s.get))', ['A', 'B', '90', 'Error'], 1, 'max with key=s.get finds the name with the highest mark.'),
  E('What does this code show?', 's = {"A": 80}\ns.pop("A")\nprint(len(s))', ['0', '1', 'A', 'Error'], 0, 'pop() removes the student.'),
  E('Which structure suits storing a name and a mark for each student?', '', ['A dictionary', 'A tuple of numbers', 'A set', 'A string'], 0, 'Names are keys and marks are values.'),
  E('What does this code show?', 's = {"A": 80, "B": 40}\nprint(len([k for k, v in s.items() if v >= 50]))', ['1', '2', '80', 'Error'], 0, 'Only "A" has a mark >= 50.')],
  medium: [
  M('Given s = {"A": 80, "B": 60}, write an expression for the average mark.', 's = {"A": 80, "B": 60}', ['sum(s.values()) / len(s)'], '70.0', 'Total divided by the number of students.'),
  M('Given s = {"A": 80}, write a statement that adds the student "B" with mark 90.', 's = {"A": 80}', ['s["B"] = 90'], 'var:s == {"A": 80, "B": 90}', 'Assign to a new key.'),
  M('Given s = {"A": 80, "B": 60}, write an expression for the name with the lowest mark.', 's = {"A": 80, "B": 60}', ['min(s, key=s.get)'], '"B"', 'min with key=s.get.'),
  M('Given s = {"A": 80, "B": 60}, write an expression for the highest mark.', 's = {"A": 80, "B": 60}', ['max(s.values())'], '80', 'max() over s.values() returns the top numeric mark.')],
  difficult: [
  D('Class report', 'Read n, then n lines holding a name and a mark separated by a space. Print the average mark with 2 decimals, then the name of the top student.', [['3\nAsha 90\nRavi 75\nMeena 60', '75.00\nAsha'], ['1\nZed 50', '50.00\nZed'], ['2\nA 80\nB 90', '85.00\nB']], 'n = int(input())\nmarks = {}\nfor _ in range(n):\n    name, mark = input().split()\n    marks[name] = int(mark)\nprint(f"{sum(marks.values()) / n:.2f}")\nprint(max(marks, key=marks.get))'),
  D('Find a student', 'Read n, then n lines holding a name and a mark separated by a space. Then read a name. Print that student\'s mark, or Not found.', [['2\nAsha 90\nRavi 75\nRavi', '75'], ['1\nAsha 90\nZed', 'Not found'], ['2\nA 1\nB 2\nA', '1']], 'n = int(input())\nmarks = {}\nfor _ in range(n):\n    name, mark = input().split()\n    marks[name] = int(mark)\nquery = input()\nprint(marks.get(query, "Not found"))'),
  D('Passing students', 'Read n, then n lines of "name mark". Print a sorted list of student names with mark >= 50.', [['3\nRavi 40\nAsha 80\nBala 50', "['Asha', 'Bala']"], ['1\nZed 20', '[]']], 'passed = []\nfor _ in range(int(input())):\n    name, mark = input().split()\n    if int(mark) >= 50:\n        passed.append(name)\nprint(sorted(passed))')] },
43: { easy: [
  E('What does this code show?', 'tasks = ["a"]\ntasks.append("b")\nprint(len(tasks))', ['1', '2', '3', 'Error'], 1, 'append() adds a task.'),
  E('What does this code show?', `with open("t.txt", "w") as f:\n    f.write("x\\ny\\n")\nwith open("t.txt") as f:\n    print([l.strip() for l in f])`, [`['x', 'y']`, 'xy', `['x', 'y', '']`, 'Error'], 0, 'Each line is read and stripped of its newline.'),
  E('Which file mode saves the whole list fresh each time?', '', ['"w"', '"r"', '"a"', '"x"'], 0, '"w" replaces the old file content.'),
  E('What does this code show?', `print([f"{i}. {t}" for i, t in enumerate(["a", "b"], start=1)])`, [`['1. a', '2. b']`, `['0. a', '1. b']`, '1. a 2. b', 'Error'], 0, 'enumerate(start=1) numbers the tasks from 1.'),
  E('What should the program do when todo.txt does not exist on the first run?', '', ['Start with an empty list', 'Crash', 'Delete other files', 'Stop for ever'], 0, 'Catch FileNotFoundError and carry on with no tasks.'),
  E('What does this code show?', 'tasks = ["a", "b", "c"]\ntasks.pop(0)\nprint(tasks)', [`['b', 'c']`, `['a', 'b']`, `['a', 'c']`, 'Error'], 0, 'pop(0) removes the first task.')],
  medium: [
  M('Given tasks = ["a", "b"], write a statement that removes "a".', 'tasks = ["a", "b"]', ['tasks.remove("a")'], 'var:tasks == ["b"]', 'remove() deletes the first match.'),
  M('Write the first line of a with block that opens todo.txt for writing as f.', '', ['with open("todo.txt", "w") as f:'], 'skip', 'Mode "w" for writing.'),
  M('Given an open file f, write a list comprehension that gives each line with the whitespace stripped.', '', ['[line.strip() for line in f]', '[l.strip() for l in f]', '[x.strip() for x in f]'], 'skip', 'Loop over the file and strip each line.'),
  M('Given tasks = ["read", "code"], write a statement that adds "test" to the end.', 'tasks = ["read", "code"]', ['tasks.append("test")'], 'var:tasks == ["read", "code", "test"]', 'append() adds a new item at the end.')],
  difficult: [
  D('Save and reload tasks', 'Read n task names (one per line), then read one more task name to remove. Save the remaining tasks to a file, read them back and print them as a list. If the name is not in the list, remove nothing.', [['3\na\nb\nc\nb', "['a', 'c']"], ['1\nx\nx', '[]'], ['2\na\nb\nz', "['a', 'b']"]], 'n = int(input())\ntasks = [input() for _ in range(n)]\ngone = input()\nif gone in tasks:\n    tasks.remove(gone)\nwith open("todo.txt", "w") as f:\n    for t in tasks:\n        f.write(t + "\\n")\nwith open("todo.txt") as f:\n    print([line.strip() for line in f])'),
  D('Numbered list', 'Read n, then n task names (one per line). Print them numbered, each on its own line, like: 1. Study', [['2\nStudy\nRun', '1. Study\n2. Run'], ['1\nA', '1. A'], ['3\nx\ny\nz', '1. x\n2. y\n3. z']], 'n = int(input())\nfor i in range(1, n + 1):\n    print(f"{i}. {input()}")'),
  D('Complete task by number', 'Read n tasks (one per line), then read a 1-based task number k to mark done and remove. Print the remaining tasks as a list.', [['3\na\nb\nc\n2', "['a', 'c']"], ['1\nonly\n1', '[]']], 'n = int(input())\ntasks = [input() for _ in range(n)]\nk = int(input())\ntasks.pop(k - 1)\nprint(tasks)')] },
44: { easy: [
  E('What does this code show?', 'class Q:\n    def __init__(self, a):\n        self.a = a\n    def check(self, r):\n        return r == self.a\nprint(Q("yes").check("yes"))', ['True', 'False', 'yes', 'Error'], 0, 'The reply equals the stored answer.'),
  E('What does this code show?', 'class Quiz:\n    def __init__(self):\n        self.score = 0\n    def add(self):\n        self.score += 1\nq = Quiz()\nq.add()\nq.add()\nprint(q.score)', ['0', '1', '2', 'Error'], 2, 'Two calls add two points.'),
  E('Which class would you create for one question with its answer?', '', ['Question', 'Score', 'Print', 'Loop'], 0, 'Name classes after the things in your program.'),
  E('What does this code show?', 'print(" Paris ".strip().lower() == "paris")', ['True', 'False', 'paris', 'Error'], 0, 'Cleaning the reply makes the check fair.'),
  E('Why keep the score inside a Quiz object?', '', ['The data and the methods that change it stay together', 'It makes the score private for ever', 'It speeds up Python', 'Python requires it'], 0, 'That is encapsulation.'),
  E('What does this code show?', 'score, total = 3, 4\nprint(f"{round(score / total * 100)}%")', ['75%', '0.75%', '3%', 'Error'], 0, '3 / 4 * 100 is 75%.')],
  medium: [
  M('Write the method line for a method named check inside a class, taking reply.', '', ['def check(self, reply):'], 'skip', 'Methods start with self.'),
  M('Given reply = "  PARIS ", write an expression that cleans it to "paris".', 'reply = "  PARIS "', ['reply.strip().lower()', 'reply.lower().strip()'], '"paris"', 'Remove spaces and lower the case.'),
  M('Write the statement that adds 1 to the object\'s score attribute inside a method.', '', ['self.score += 1', 'self.score = self.score + 1'], 'skip', 'Use self so it changes the object.'),
  M('Given correct = 3 and total = 4, write an expression for the percentage as a whole number.', 'correct = 3\ntotal = 4', ['round(correct / total * 100)', 'int(correct / total * 100)'], '75', 'Divide correct by total and multiply by 100.')],
  difficult: [
  D('Quiz score', 'Read n, then n correct answers (one per line), then n replies (one per line). Use a Question class with a check method. Print the score as correct/n. Ignore capital letters and spaces around the reply.', [['2\nparis\nblue\n Paris\nred', '1/2'], ['1\nx\nX', '1/1'], ['3\na\nb\nc\nz\ny\nx', '0/3']], 'class Question:\n    def __init__(self, answer):\n        self.answer = answer\n    def check(self, reply):\n        return reply.strip().lower() == self.answer.strip().lower()\nn = int(input())\nquestions = [Question(input()) for _ in range(n)]\nscore = 0\nfor q in questions:\n    if q.check(input()):\n        score += 1\nprint(f"{score}/{n}")'),
  D('Score keeper', 'Define a Quiz class with a score and an add_point() method. Read n, then n lines that are each right or wrong. Call add_point() for every right and print the final score.', [['3\nright\nwrong\nright', '2'], ['0', '0'], ['2\nwrong\nwrong', '0']], 'class Quiz:\n    def __init__(self):\n        self.score = 0\n    def add_point(self):\n        self.score += 1\nquiz = Quiz()\nfor _ in range(int(input())):\n    if input() == "right":\n        quiz.add_point()\nprint(quiz.score)'),
  D('Quiz percentage', 'Read correct and total (one per line). Print the rounded integer percentage followed by % and Pass if >= 70 else Retry.', [['3\n4', '75% Pass'], ['2\n4', '50% Retry']], 'c = int(input())\nt = int(input())\npct = round(c / t * 100)\nprint(f"{pct}% {\"Pass\" if pct >= 70 else \"Retry\"}")')] },
45: { easy: [
  E('What does this code show?', 'nums = [3, 1, 2]\nprint(sorted(nums)[-1])', ['1', '2', '3', 'Error'], 2, 'The last item of the sorted list is the largest.'),
  E('What does this code show?', 'd = {"a": 1}\nd["b"] = 2\nprint(sum(d.values()))', ['1', '2', '3', 'Error'], 2, '1 + 2 = 3.'),
  E('What does this code show?', 'def f(n):\n    return n if n <= 1 else f(n - 1) + f(n - 2)\nprint(f(6))', ['5', '8', '13', 'Error'], 1, 'These are Fibonacci numbers: 0, 1, 1, 2, 3, 5, 8.'),
  E('What does this code show?', 'print([c for c in "hello" if c in "aeiou"])', [`['e', 'o']`, `['h', 'l', 'l']`, 'eo', 'Error'], 0, 'The comprehension keeps only vowels.'),
  E('What does this code show?', 'class A:\n    def __init__(self):\n        self.n = 1\nclass B(A):\n    def __init__(self):\n        super().__init__()\n        self.n += 1\nprint(B().n)', ['1', '2', '3', 'Error'], 1, 'super().__init__() sets n to 1, then B adds 1.'),
  E('What does this code show?', 'try:\n    print(int("x"))\nexcept ValueError:\n    print("bad")', ['x', 'bad', '0', 'Error'], 1, 'The error is caught.'),
  E('What does this code show?', 'import json\nprint(json.dumps([1, 2]))', ['[1, 2]', '"[1, 2]"', '1 2', 'Error'], 0, 'A list becomes JSON text.'),
  E('What does this code show?', 'print(list(map(lambda x: x * 2, filter(lambda x: x > 1, [1, 2, 3]))))', ['[4, 6]', '[2, 4, 6]', '[2, 3]', 'Error'], 0, 'filter keeps 2 and 3, then map doubles them.')],
  medium: [
  M('Given words = ["bb", "a", "ccc"], write an expression for the longest word.', 'words = ["bb", "a", "ccc"]', ['max(words, key=len)'], '"ccc"', 'max with key=len.'),
  M('Given nums = [1, 2, 3, 4], write an expression for the sum of the squares of the even numbers.', 'nums = [1, 2, 3, 4]', ['sum(n * n for n in nums if n % 2 == 0)', 'sum([n * n for n in nums if n % 2 == 0])', 'sum(n ** 2 for n in nums if n % 2 == 0)', 'sum([n ** 2 for n in nums if n % 2 == 0])', 'sum(x * x for x in nums if x % 2 == 0)', 'sum([x * x for x in nums if x % 2 == 0])'], '20', 'Filter the even numbers, square them, then add.'),
  M('Given text = "a1b22" and re already imported, write an expression that gives all the numbers as a list of strings.', 'import re\ntext = "a1b22"', [`re.findall(r"\\d+", text)`], `['1', '22']`, 'findall with \\d+.'),
  M('Given d = {"a": 3, "b": 1}, write an expression that gives the keys sorted by their values.', 'd = {"a": 3, "b": 1}', ['sorted(d, key=d.get)'], `['b', 'a']`, 'sorted with key=d.get.'),
  M('Write a lambda that is True when x is even.', '', ['lambda x: x % 2 == 0'], 'fn:4=True', 'lambda parameter: expression.')],
  difficult: [
  D('Number summary', 'Read a line of integers separated by spaces. Print the largest, then the smallest, then the average with 2 decimals, each on its own line.', [['3 1 2', '3\n1\n2.00'], ['10', '10\n10\n10.00'], ['4 8', '8\n4\n6.00']], 'nums = [int(x) for x in input().split()]\nprint(max(nums))\nprint(min(nums))\nprint(f"{sum(nums) / len(nums):.2f}")'),
  D('Word statistics', 'Read a text. Print how many words it has, then the longest word. If several words are equally long, print the first one.', [['the quick brown fox', '4\nquick'], ['hi', '1\nhi'], ['a bb cc', '3\nbb']], 'words = input().split()\nprint(len(words))\nprint(max(words, key=len))'),
  D('Stack', 'Define a class Stack with push(x), pop() and size(). Read commands, one per line: "push X" stores X, "pop" prints the removed item (or Empty if there is none), "size" prints how many items there are, and "end" stops the program.', [['push 1\npush 2\npop\nsize\nend', '2\n1'], ['size\nend', '0'], ['push a\npop\npop\nend', 'a\nEmpty']], 'class Stack:\n    def __init__(self):\n        self.items = []\n    def push(self, x):\n        self.items.append(x)\n    def pop(self):\n        return self.items.pop() if self.items else "Empty"\n    def size(self):\n        return len(self.items)\ns = Stack()\nwhile True:\n    cmd = input().split()\n    if cmd[0] == "end":\n        break\n    if cmd[0] == "push":\n        s.push(cmd[1])\n    elif cmd[0] == "pop":\n        print(s.pop())\n    else:\n        print(s.size())')] }
}
