# CodeNexa manual test plan (about 45 minutes)

Do each step and compare with "Expect". Keep the browser console (F12) open the whole time: **any red error is a bug, please send it to me.** Also watch the API terminal. Start both servers first (`cd server && npm run dev`, then `npm run dev`), and use a fresh test account.

## A. Accounts
| Do | Expect |
|---|---|
| Register with a bad email, a short password, mismatched confirm | Red message under each wrong field, nothing created |
| Register properly | Lands on the dashboard: Day 1, 0 of 45, level 1 |
| Click the eye on Password and on Confirm password (Register and Login) | Text shows, then hides; each field separately |
| Click **Log out** | A popup opens **under the button, on the right side**, with an arrow pointing at the button |
| Press Escape / click outside / click Cancel | Popup closes, you stay logged in (test the three separately) |
| Click Log out, then **Yes, Logout** | Logged out and on the Login page |
| Resize the window to phone width and open the popup | Fully visible, nothing cut off |
| Login > Forgot Password? > your email | Same message for any email; the link prints in the API terminal |
| Open that link, set a new password | "Password updated"; the old password no longer works, the new one does; the same link now says invalid |
| Settings > Change password (wrong current, then correct) | Wrong: clear error. Correct: you stay logged in |

## B. Learning
| Do | Expect |
|---|---|
| Roadmap | Day 1 open, every other day locked; clicking a locked day is not possible |
| Open `/day/2` by typing it | "Day 2 is locked" |
| Day 1 > View Lesson, switch the 4 styles | Same lesson, different presentation; the style is remembered after a refresh |
| Day 1 > Easy: answer badly, submit | Result page: Not passed, mistakes with explanations, Day 2 still locked |
| Retry, answer all right | Passed, +50 XP, "Day 2 is now unlocked", New best |
| Retry and fail on purpose | Best score stays, latest drops, attempts +1, Day 1 stays completed |
| Day 1 > Medium: type `print( 'Python Rocks' )` for task 1 | Marked correct |
| Dashboard | Progress bar, XP, level, streak, best and latest scores match what you did |
| Pass Days 1 to 3 | Day 4 unlocks; Achievements shows First Day (and the Foundation badge only after Day 7) |

## C. Difficult level (only if you set up the code runner)
| Do | Expect |
|---|---|
| Day 1 > Difficult, write `print("Hello, CodeNexa!")`, Run tests | Passes, XP awarded |
| Submit wrong code | Failed tests shown with expected and your output; hidden tests show only "Wrong output" |
| Without the runner configured | A clear message that the runner is not set up; nothing saved |
| The five safety checks in `docs/PHASE8_SETUP.md` | Each fails safely with a reason |

## D. Function Library
| Do | Expect |
|---|---|
| Open Function Library | "139 built-in functions and methods"; "Showing 139 of 139" |
| Search `upper`, `sort`, `File`, `zzzz` | Sensible results; `zzzz` shows a no-results message with Clear |
| Pick a category, then a difficulty | List shrinks; count changes; both filters combine |
| Click a card, press **Copy code**, paste somewhere | Full explanation opens; button says Copied!; the example pastes |
| Phone width | One card per row, filter chips scroll sideways |

## E. Settings, alarm, achievements, profile
| Do | Expect |
|---|---|
| Settings > change lesson style and goal, save, reload | Saved |
| Alarm on, 2 minutes from now, Allow notifications, save, wait with the tab open | Notification, chime and a banner |
| Send a test reminder | A notification appears |
| Background reminders switch | Explains "not set up" unless you added the push keys |
| Achievements | 22 badges, locked ones with progress bars; leaderboard empty until someone opts in |
| Turn the leaderboard on in Settings | Your name appears; turn it off and it disappears |
| Profile | Matches the dashboard; scores by difficulty |

## F. Data safety
| Do | Expect |
|---|---|
| Stop both servers and start them again, log in | Same account, XP and progress |
| Look at `server/data` (or your database) | Passwords are long hashes, never your real password |

## G. Production build
| Do | Expect |
|---|---|
| `npm run test:all` | Everything passes |
| `npm run build` | Finishes without errors and creates `dist/` |
| `NODE_ENV=production COOKIE_SECURE=false JWT_SECRET=<32+ characters> node server/index.js`, open http://localhost:4000 | The whole site works from one address; refreshing on /library or /settings still works |

## H. Interview section
| Do | Expect |
|---|---|
| Click **Interview** in the navbar (logged out, then logged in) | Logged out: sent to Login. Logged in: "Top 100 Python interview questions", "Showing 100 of 100" |
| Click a question | Answer opens; code examples show their output; **Copy code** works |
| Click the star on three questions, refresh, choose **★ Saved (3)** | The same three stay saved |
| Choose **Must-know (25)**, then a topic and a difficulty | Count shrinks to match; filters combine; "No questions match" has a Clear button |
| Search `decorator` and `GIL` | The right questions appear first |
| Mock Interview: 5 questions, timer on, Start | Question 1 of 5 with a countdown; you cannot rate before showing the answer |
| Rate all 5 | Result page: percent, nailed/partly/missed, per-topic table, a review list; "Saved to your mock interview history" |
| Go back to the Mock Interview page | Your result is in "Your last mock interviews" |
| Coding Round > Reverse a string, write `print(input()[::-1])`, Run tests | All tests pass, "Solved!", and the problem shows ✓ in the list |
| Run wrong code | Failed test shows input, expected and your output; hidden tests show only a reason |
| Show hint, then Show solution | Hint appears; solution asks for confirmation, then shows code and a short explanation |
| Coding Round without the code runner set up | A clear "runner not set up" message, nothing saved |
| Phone width on all three Interview pages | Nothing cut off; chips scroll sideways |
