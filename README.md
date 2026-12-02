# EducatorTools with administrator dashboard
1. Extract the ZIP. Upload the contents of the educator-app-directory folder to a GitHub repository (index.html at repository root).
2. In Netlify, import the repository as a project. The included netlify.toml configures the functions and publish directory. No build command is required.
3. In Netlify project configuration, open Environment variables. Add ADMIN_PASSWORD with a strong unique password (Functions scope, production context if offered). Redeploy.
4. Open the deployed site, click Admin, and sign in. Edit the four sample links or delete them. Save drafts and click Publish changes. Visitors see the published list.

The catalogue is stored in Netlify Blobs. The password is checked on the server for every write and held only in the admin tab's memory. Use HTTPS and sign out when finished. There is no rate limiting or multi-user conflict protection in this version; use a strong random password and one admin tab at a time. No icon uploads: select built-in icons. No live deployment test has been performed. Manual drag-and-drop is not recommended because this version requires server functions and dependencies.
