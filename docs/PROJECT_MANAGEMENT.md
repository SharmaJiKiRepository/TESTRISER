# Project Management Guide

Quick guide for managing tasks and tracking progress using GitHub.

---

## 🎯 Quick Start

### For Team Members:

1. **Pick a task** from GitHub Projects board
2. **Create a branch** from the issue
3. **Write code** and commit
4. **Create PR** linking to the issue
5. **AI reviews** your code automatically
6. **Team reviews** and approves
7. **Merge** and issue auto-closes

---

## 📋 Creating Issues

### When to Create an Issue:

- 🐛 Found a bug → Use **Bug Report** template
- ✨ New feature idea → Use **Feature Request** template
- 📋 General task/work → Use **Task/Chore** template

### How to Create:

1. Go to: `github.com/himanshu077/smartcontact-ai/issues/new/choose`
2. Select template
3. Fill in all required fields
4. Add appropriate labels
5. Assign to yourself or team member
6. Click **Submit new issue**

---

## 🗂️ GitHub Projects Board

### Setup (One-Time):

1. Go to repository → **Projects** tab
2. Click **New project**
3. Choose **Board** template
4. Name it: "SmartContact AI Development"
5. Add columns:
   - 📥 **Backlog** - All new issues
   - ✅ **Ready** - Approved and ready to work on
   - 🚧 **In Progress** - Currently being worked on
   - 👀 **Review** - PR submitted, needs review
   - ✅ **Done** - Completed and merged

### Using the Board:

**As a Developer:**

1. Move issue from **Ready** → **In Progress** when you start
2. Create branch: `git checkout -b feature/issue-123`
3. When PR is ready, it auto-moves to **Review**
4. After merge, auto-moves to **Done**

**As a Project Lead:**

1. Review new issues in **Backlog**
2. Move approved items to **Ready**
3. Assign issues to team members
4. Track progress across columns

---

## 🔄 Workflow

### Standard Workflow:

```
Issue Created
    ↓
Add to Backlog
    ↓
Review & Move to Ready
    ↓
Developer Assigns Self
    ↓
Move to In Progress
    ↓
Create Branch (feature/issue-123)
    ↓
Write Code + Commit
    ↓
Create PR (mention "Closes #123")
    ↓
Auto-moves to Review
    ↓
AI Code Review (automatic)
    ↓
Team Review & Approve
    ↓
Merge PR
    ↓
Auto-moves to Done
    ↓
Issue Auto-closes
```

---

## 🏷️ Labels System

### Priority Labels:

- 🔴 **critical** - Urgent, blocks users
- 🟠 **high** - Important, should do soon
- 🟡 **medium** - Normal priority
- 🟢 **low** - Nice to have

### Type Labels:

- 🐛 **bug** - Something broken
- ✨ **enhancement** - New feature
- 📋 **task** - General work
- 📚 **documentation** - Docs update
- 🔒 **security** - Security issue
- ⚡ **performance** - Speed improvement

### Status Labels:

- 🔍 **needs-triage** - Needs review by maintainer
- 💬 **needs-discussion** - Needs team discussion
- ✋ **blocked** - Waiting on something
- ❓ **needs-info** - Needs more details

### Component Labels:

- 🎨 **frontend** - Frontend code
- ⚙️ **backend** - Backend code
- 🗄️ **database** - Database changes
- 🚀 **deployment** - CI/CD, infrastructure

---

## 📝 Issue Linking

### Link Issues to PRs:

In your PR description, use keywords:

```markdown
Closes #123
Fixes #124
Resolves #125
```

**Benefits:**

- ✅ PR automatically linked to issue
- ✅ Issue auto-closes when PR merges
- ✅ Easy to track which PR fixed what

### Link Related Issues:

```markdown
Related to #100
Depends on #101
Blocks #102
```

---

## 👥 Team Collaboration

### Assigning Work:

**Self-assign:**

```bash
# On issue page, click "Assignees" → Select yourself
```

**Assign to teammate:**

```bash
# Mention in comment: @username can you handle this?
# Then assign them
```

### Code Review:

1. **Request review** when creating PR
2. **Reviewer gets notified**
3. **AI reviews automatically** (always happens)
4. **Human reviews** for logic/design
5. **Approve or request changes**

### Communication:

- 💬 **Comment on issues** for discussions
- 🏷️ **Use labels** to indicate status
- 📌 **Pin important issues** to top
- 🔔 **Watch the repo** for notifications

---

## 📊 Tracking Progress

### For Developers:

**Daily:**

- Check assigned issues
- Update PR status
- Respond to review comments

**Weekly:**

- Review completed work
- Plan next tasks

### For Project Leads:

**Daily:**

- Review new issues
- Triage and label
- Unblock developers

**Weekly:**

- Sprint planning
- Review board status
- Close stale issues

---

## 🎯 Best Practices

### ✅ DO:

1. **One issue per bug/feature** - Keep focused
2. **Clear titles** - "Fix login button crash" not "Button broken"
3. **Link PRs to issues** - Use "Closes #123"
4. **Update issue status** - Move cards on board
5. **Add labels** - Helps filtering and searching
6. **Write clear descriptions** - Others should understand
7. **Close completed issues** - Keep board clean

### ❌ DON'T:

1. **Multiple issues in one** - Split them up
2. **Vague descriptions** - Be specific
3. **Skip templates** - They ensure quality
4. **Leave issues unassigned** - Assign someone
5. **Forget to link PRs** - Issues won't auto-close
6. **Never update board** - Keep it current

---

## 🔍 Finding Work

### I want to work on something:

1. Go to **Projects board**
2. Look in **Ready** column
3. Filter by:
   - Your skills (frontend/backend)
   - Labels (bug/feature/task)
   - Priority (critical/high first)
4. Assign to yourself
5. Move to **In Progress**
6. Start coding!

### Quick filters:

- **Good first issues:** `label:good-first-issue`
- **Bugs only:** `label:bug is:open`
- **High priority:** `label:high is:open`
- **Unassigned:** `no:assignee is:open`

---

## 🤖 Automation

### What Happens Automatically:

1. ✅ **AI code review** - Every PR gets reviewed by Claude
2. ✅ **CI checks** - Lint, type-check, build automatically
3. ✅ **Issue closes** - When PR with "Closes #123" merges
4. ✅ **Labels added** - By template selection
5. ✅ **Board updates** - When PR status changes

### What You Do Manually:

1. ⚙️ Move issue to **In Progress**
2. ⚙️ Assign issues to people
3. ⚙️ Add priority labels
4. ⚙️ Close stale/duplicate issues
5. ⚙️ Review and approve PRs

---

## 📚 Resources

### GitHub Guides:

- [Issues Guide](https://docs.github.com/en/issues)
- [Projects Guide](https://docs.github.com/en/issues/planning-and-tracking-with-projects)
- [Pull Requests](https://docs.github.com/en/pull-requests)

### Project Docs:

- [Contributing Guide](../.github/CONTRIBUTING.md)
- [PR Template](../.github/PULL_REQUEST_TEMPLATE.md)
- [Development Guide](./DEVELOPMENT.md)

---

## 🆘 Common Questions

**Q: Do I need to create an issue for every PR?**
A: Yes, for features and bugs. Small fixes (typos) can skip it.

**Q: Who reviews PRs?**
A: AI reviews automatically. Then a team member reviews.

**Q: Can I work on unassigned issues?**
A: Yes! Assign it to yourself first, then start.

**Q: How do I link multiple issues to one PR?**
A: Use multiple lines: "Closes #1" and "Closes #2"

**Q: What if an issue is blocked?**
A: Add "blocked" label and comment why. Mention what unblocks it.

**Q: Can I create custom labels?**
A: Yes, but discuss with team first for consistency.

---

## 🎉 Quick Tips

- 🏷️ **Use labels liberally** - Makes searching easier
- 🔗 **Always link PRs** - "Closes #123" in PR description
- 💬 **Comment progress** - Keep team updated
- 🎯 **Small PRs** - Easier to review
- ✅ **Test before PR** - Run lint and tests locally
- 📸 **Add screenshots** - For UI changes
- 🤝 **Review others' PRs** - Help the team
- 🔄 **Keep board updated** - Move cards as you work

---

**Questions?** Ask in issue comments or team chat!

**Last Updated:** January 2025
