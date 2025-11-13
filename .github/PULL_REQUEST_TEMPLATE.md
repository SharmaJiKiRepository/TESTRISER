## 📝 Description

<!-- Provide a brief description of your changes -->

## 🎯 Type of Change

<!-- Mark the relevant option with an "x" -->

- [ ] 🐛 Bug fix (non-breaking change which fixes an issue)
- [ ] ✨ New feature (non-breaking change which adds functionality)
- [ ] 💥 Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] 📚 Documentation update
- [ ] 🎨 Code refactoring (no functional changes)
- [ ] ⚡ Performance improvement
- [ ] 🔒 Security fix

## 🔗 Related Issues

<!-- Link related issues here using #issue_number -->

Closes #

## 🧪 Testing

<!-- Describe the tests you ran to verify your changes -->

- [ ] Backend type check passes (`npm run type-check`)
- [ ] Frontend type check passes (`npm run type-check`)
- [ ] Linting passes (`npm run lint`)
- [ ] All tests pass (`npm test`)
- [ ] Tested manually in development environment
- [ ] Tested with demo credentials

## 📸 Screenshots (if applicable)

<!-- Add screenshots to help explain your changes -->

## ✅ Code Quality Checklist

<!-- Ensure your code follows project standards -->

- [ ] I have followed project coding standards
- [ ] Constants are properly organized in `/lib/constants/`
- [ ] Utility functions are in `/lib/utils/` or `/src/utils/`
- [ ] No hardcoded values (using constants instead)
- [ ] Added/updated TypeScript types where needed
- [ ] Error handling is implemented
- [ ] Security best practices followed (no exposed secrets, proper validation)
- [ ] Code is properly documented with JSDoc comments

## 🤖 AI Code Review

<!-- Claude AI will automatically review your code and post feedback -->
<!-- Please address any issues raised by the AI review before requesting human review -->

- [ ] I will review and address Claude AI feedback

## 📚 Documentation

- [ ] Updated relevant documentation in `/docs/`
- [ ] Updated API documentation if endpoints changed
- [ ] Updated README if necessary
- [ ] Added inline code comments for complex logic

## 🔐 Security

- [ ] No sensitive data (passwords, API keys, tokens) in code
- [ ] Input validation added where needed
- [ ] SQL injection prevention (using Drizzle ORM properly)
- [ ] XSS prevention (proper escaping)
- [ ] CORS configured correctly
- [ ] JWT tokens handled securely

## 🚀 Deployment Notes

<!-- Any special deployment considerations? -->

- [ ] No database migrations required
- [ ] Database migrations included (if needed)
- [ ] Environment variables added/changed (document in PR description)
- [ ] No breaking changes to API
- [ ] Backward compatible

## 👥 Reviewers

<!-- Tag relevant reviewers -->

@reviewer1 @reviewer2

---

## 📋 Pre-Merge Checklist

Before merging, ensure:

- [ ] All CI checks pass ✅
- [ ] Claude AI code review feedback addressed 🤖
- [ ] At least one human approval ✅
- [ ] No merge conflicts
- [ ] Branch is up to date with base branch
- [ ] Ready for production deployment

---

**Note:** The CI pipeline will automatically:

- ✅ Run type checks
- ✅ Run linting
- ✅ Build frontend and backend
- ✅ Run security audit
- ✅ Validate database schema
- 🤖 Perform AI code review with Claude

Please wait for all checks to complete before requesting review.
