# Deployment Guide

This guide covers deploying the MPHIL Research DR platform to various hosting services.

## Prerequisites

- Supabase project set up with database schema
- Environment variables configured
- Domain name (optional)

## Deployment Options

### 1. Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

1. **Connect your repository**
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with GitHub
   - Import your repository

2. **Configure environment variables**
   - In Vercel dashboard, go to Project Settings > Environment Variables
   - Add all variables from your `.env.local`:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
     NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
     ```

3. **Deploy**
   - Vercel will automatically deploy on every push to main branch
   - Your app will be available at `https://your-project.vercel.app`

### 2. Netlify

1. **Build settings**
   - Build command: `npm run build`
   - Publish directory: `.next`

2. **Environment variables**
   - Add all environment variables in Netlify dashboard
   - Same variables as Vercel

3. **Deploy**
   - Connect your repository
   - Deploy automatically on git push

### 3. Railway

1. **Connect repository**
   - Go to [railway.app](https://railway.app)
   - Connect your GitHub repository

2. **Environment variables**
   - Add all required environment variables
   - Railway will automatically detect Next.js

3. **Deploy**
   - Railway will build and deploy automatically

### 4. Self-hosted (VPS/Dedicated Server)

1. **Server setup**
   ```bash
   # Install Node.js 18+
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # Install PM2 for process management
   npm install -g pm2
   ```

2. **Deploy application**
   ```bash
   # Clone repository
   git clone <your-repo-url>
   cd mphil-research-dr

   # Install dependencies
   npm install

   # Build application
   npm run build

   # Start with PM2
   pm2 start npm --name "mphil-research-dr" -- start
   pm2 save
   pm2 startup
   ```

3. **Configure reverse proxy (Nginx)**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Supabase Configuration

### 1. Database Setup

1. **Run the schema**
   - Copy the contents of `supabase/schema.sql`
   - Run it in your Supabase SQL editor

2. **Configure RLS policies**
   - The schema includes Row Level Security policies
   - Test that users can only access their own data

### 2. Authentication Setup

1. **Enable providers**
   - Go to Authentication > Providers in Supabase dashboard
   - Enable Email and Google OAuth (optional)

2. **Configure redirects**
   - Add your production URL to allowed redirects
   - Format: `https://your-domain.com/auth/callback`

3. **Email templates**
   - Customize email templates in Authentication > Email Templates
   - Update confirmation and reset password emails

### 3. Storage (Optional)

If you plan to store files:
1. Go to Storage in Supabase dashboard
2. Create a bucket for file uploads
3. Configure RLS policies for the bucket

## Environment Variables

### Required Variables

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# App Configuration
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### Optional Variables

```bash
# Analytics (optional)
NEXT_PUBLIC_GA_ID=your_google_analytics_id

# Email (if using custom SMTP)
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
```

## Post-Deployment Checklist

- [ ] Environment variables configured
- [ ] Database schema applied
- [ ] Authentication working
- [ ] Public links generating correctly
- [ ] Text annotation functioning
- [ ] Questionnaire system working
- [ ] Data export working
- [ ] SSL certificate installed (if self-hosting)
- [ ] Domain configured (if using custom domain)

## Monitoring and Maintenance

### 1. Application Monitoring

- Set up error tracking (Sentry, LogRocket)
- Monitor performance metrics
- Set up uptime monitoring

### 2. Database Monitoring

- Monitor Supabase usage and limits
- Set up database backups
- Monitor query performance

### 3. Security

- Regularly update dependencies
- Monitor for security vulnerabilities
- Review access logs
- Keep Supabase credentials secure

## Troubleshooting

### Common Issues

1. **Authentication not working**
   - Check redirect URLs in Supabase
   - Verify environment variables
   - Check browser console for errors

2. **Database connection issues**
   - Verify Supabase URL and keys
   - Check RLS policies
   - Test queries in Supabase dashboard

3. **Build failures**
   - Check Node.js version (18+)
   - Clear `.next` folder and rebuild
   - Check for TypeScript errors

4. **Performance issues**
   - Enable Supabase caching
   - Optimize database queries
   - Use CDN for static assets

### Support

For deployment issues:
1. Check the application logs
2. Review Supabase logs
3. Check browser developer tools
4. Create an issue in the repository

## Scaling Considerations

### Database Scaling

- Monitor Supabase usage limits
- Consider database connection pooling
- Optimize queries for large datasets

### Application Scaling

- Use CDN for static assets
- Implement caching strategies
- Consider serverless functions for heavy processing

### User Management

- Implement user roles and permissions
- Add rate limiting for API calls
- Monitor user activity and usage patterns
