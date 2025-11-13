# Contributing to Smart Contact AI

Thank you for your interest in contributing to Smart Contact AI! This document provides guidelines and instructions for contributing.

---

## 🚀 Getting Started

### New to the project?

👉 **Read:** [Project Management Guide](../docs/PROJECT_MANAGEMENT.md)

### Contributing Steps:

1. **Find or create an issue** - See [Project Management Guide](../docs/PROJECT_MANAGEMENT.md#creating-issues)
2. **Assign yourself** to the issue
3. **Fork the repository**
4. **Clone your fork:**
   ```bash
   git clone https://github.com/yourusername/smartcontactai.git
   cd smartcontactai
   ```
5. **Create a branch:**
   ```bash
   git checkout -b feature/issue-123-your-feature-name
   ```
6. **Make your changes** following the guidelines below
7. **Test your changes** thoroughly
8. **Submit a pull request** (link to issue: "Closes #123")

---

## 📋 Development Workflow

### 1. Setup Development Environment

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (in new terminal)
cd frontend
npm install
npm run dev
```

### 2. Before Committing

Run these checks locally:

```bash
# Backend
cd backend
npm run type-check    # TypeScript type checking
npm run lint          # ESLint
npm run test          # Run tests

# Frontend
cd frontend
npm run type-check    # TypeScript type checking
npm run lint          # ESLint
npm run test          # Run tests
```

### 3. Commit Messages

Follow conventional commits format:

```
type(scope): description

[optional body]

[optional footer]
```

**Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**

```
feat(auth): add JWT token refresh mechanism
fix(api): resolve CORS issue on /api/admin routes
docs(readme): update setup instructions
refactor(utils): split constants into domain files
```

---

## 🎯 Code Standards

### Follow Project Standards

Key principles:

- ✅ Use **constants** for immutable config values
- ✅ Use **utils** for reusable functions
- ✅ Split by domain (api.ts, routes.ts, auth.ts, etc.)
- ✅ Proper TypeScript typing
- ✅ Document complex logic with JSDoc

### Code Organization

```typescript
// ❌ Bad - Hardcoded values
const apiUrl = 'http://localhost:5000';
const maxRetries = 3;

// ✅ Good - Using constants
import { API_CONFIG } from './constants';
const apiUrl = API_CONFIG.BASE_URL;
const maxRetries = API_CONFIG.MAX_RETRIES;
```

```typescript
// ❌ Bad - Inline function
const isValid = email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);

// ✅ Good - Using utils
import { validateEmail } from './utils';
const isValid = validateEmail(email);
```

---

## 🔒 Security Guidelines

1. **Never commit secrets**
   - No API keys, passwords, or tokens in code
   - Use environment variables

2. **Input Validation**
   - Always validate user input
   - Use Zod schemas

3. **SQL Injection Prevention**
   - Use Drizzle ORM (never raw SQL)
   - Parameterize queries

4. **XSS Prevention**
   - Sanitize user input
   - Use proper escaping

5. **Authentication**
   - Use JWT tokens securely
   - Hash passwords with bcrypt (10+ rounds)

---

## 🧪 Testing

### Writing Tests

```typescript
// Example: Backend test
describe('Authentication', () => {
  it('should hash passwords correctly', async () => {
    const password = 'test123';
    const hashed = await hashPassword(password);
    expect(hashed).not.toBe(password);
    expect(await comparePassword(password, hashed)).toBe(true);
  });
});

// Example: Frontend test
describe('LoginForm', () => {
  it('should display validation errors', async () => {
    render(<LoginForm />);
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    fireEvent.click(submitButton);
    expect(await screen.findByText('Email is required')).toBeInTheDocument();
  });
});
```

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# Watch mode
npm test -- --watch

# Coverage
npm test -- --coverage
```

---

## 🤖 AI Code Review

When you submit a pull request, Claude AI will automatically review your code and provide feedback on:

- Code quality and best practices
- Potential bugs or security issues
- Performance concerns
- TypeScript type safety
- Adherence to project standards
- Suggestions for improvement

**Please address AI feedback before requesting human review.**

---

## 📚 Documentation

### When to Update Documentation

Update documentation when you:

- Add new features
- Change API endpoints
- Modify authentication flow
- Update environment variables
- Change configuration

### Documentation Files

- `README.md` - Project overview
- `SETUP.md` - Setup instructions
- `docs/ARCHITECTURE.md` - System architecture
- `docs/DEVELOPMENT.md` - Development guide
- `docs/DEPLOYMENT.md` - Deployment guide

---

## 🔄 Pull Request Process

1. **Create PR** using the PR template
2. **Fill out all sections** of the template
3. **Link to issue** - Add "Closes #123" in description
4. **Wait for CI checks** to complete
5. **Review Claude AI feedback** and address issues
6. **Request human review** after CI passes
7. **Address review comments**
8. **Merge** after approval (issue auto-closes)

### PR Checklist

- [ ] Code follows project standards
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] CI checks pass
- [ ] AI feedback addressed
- [ ] No merge conflicts

---

## 🐛 Reporting Bugs

### Bug Report Template

```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce:

1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What you expected to happen.

**Screenshots**
If applicable, add screenshots.

**Environment:**

- OS: [e.g. Windows 11]
- Node version: [e.g. 20.9.0]
- Browser: [e.g. Chrome 120]
```

---

## 💡 Feature Requests

### Feature Request Template

```markdown
**Is your feature request related to a problem?**
A clear description of the problem.

**Describe the solution you'd like**
What you want to happen.

**Describe alternatives you've considered**
Other solutions you've thought about.

**Additional context**
Any other context or screenshots.
```

---

## 📞 Getting Help

- 📖 Read [Project Management Guide](../docs/PROJECT_MANAGEMENT.md)
- 📖 Read project documentation in [docs/](../docs/)
- 🔍 Search [existing issues](https://github.com/himanshu077/smartcontact-ai/issues)
- 💬 Create a [new issue](https://github.com/himanshu077/smartcontact-ai/issues/new/choose)
- 📧 Contact maintainers

---

## 🎉 Recognition

Contributors will be:

- Added to CONTRIBUTORS.md
- Mentioned in release notes
- Credited in the project

---

## 📄 License

By contributing, you agree that your contributions will be licensed under the project's MIT License.

---

**Thank you for contributing to Smart Contact AI! 🚀**
