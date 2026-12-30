# Praxis Teaching Studio

For professors: design lectures, collect student feedback, improve.

Design a session or course through follow-up questions, three contrasting shapes and a conversation. Then collect student feedback by link and group the comments.

## Put it online
1. Upload this folder to a GitHub repository.
2. In Supabase, create a project, run `supabase.sql` in the SQL editor, and under Authentication turn off "Allow new users to sign up" (the app creates accounts itself, after checking the invite code).
3. In Google Cloud, enable Vertex AI, create an API key and set a budget alert.
4. In Vercel, import the repository and add the settings listed in `.env.example`.
5. Open the site, create your account with your invite code, and test the student link on your phone.

Run it locally with `npm install && npm run build && npm start`.

## Privacy and limits
- Feedback is anonymous unless a student adds a name. Names are not sent to the AI. Emails and long numbers are removed first.
- Teachers have accounts (Supabase Auth). Making one needs the invite code, and each account has a daily AI limit.
- There is no password reset or account deletion screen yet; both are done in the Supabase dashboard.
- Work is saved to the account. If you edit on two devices at once, the last save wins.
- Students need no account.
- A student can send the form more than once.
- Speech capture uses the browser's speech service. It counts words and questions, and cannot show learning.
- Get your institution's approval before collecting real students' data.

Built with AI assistance (Claude).
