# How Example Corp cut developer onboarding from three days to one

**Company:** Example Corp, a 40-person logistics software company in Vienna
**Team:** Platform team of 3, supporting 25 developers
**Using Acme since:** March 2026

## Results

- **1 day** to get a new developer to their first merged pull request, down from 3
- **20 repositories** pull shared CI and Docker files from one collection
- **No secrets in Slack** since the team moved to one-time links

## The challenge

Example Corp hired 12 developers in 2025. Each one spent most of their first three days setting
up: finding the right Docker Compose file, asking for environment variables in Slack and copying
CI configuration from whichever repository looked newest.

"Every new hire got a slightly different setup, depending on who they asked," said Jane Doe, head
of platform. "And we were pasting database passwords into chat, which our security review flagged
twice."

## The solution

The platform team moved their shared files into an Acme collection: the Compose file, the CI
workflow, the Dockerfile and a setup script. New developers run one command to pull them into a
project. Environment variables are shared through one-time links that expire after the first view.

When the team updates a base image, they change it once in the collection, and each repository
pulls the new version on its next update.

## The results

The first developer hired after the switch merged a pull request on their first afternoon. Over
the next six months, time to first merged pull request averaged one day across eight hires, down
from three. The security review closed its finding about secrets in chat.

"The setup questions in Slack just stopped," Jane said. "That's hours a week back for my team."

## What's next

Example Corp plans to add their incident runbooks to a second collection, so on-call engineers can
pull them from the terminal.

---

*Want results like these? [Start a free team](https://example.com/signup).*
