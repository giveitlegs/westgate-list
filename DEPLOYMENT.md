# Netlify Deployment Guide

## Quick Setup (5 minutes)

### Step 1: Push to GitHub
Your code is already on GitHub at: `giveitlegs/westgate-list`

### Step 2: Connect to Netlify
1. Go to https://app.netlify.com/
2. Click **"Add new site"** → **"Import an existing project"**
3. Choose **"Deploy with GitHub"**
4. Select the repository: **giveitlegs/westgate-list**
5. Choose branch: **claude/gamma-slide-deck-publisher-011CV4B67G2hgjDAJFsAr6HA**

### Step 3: Configure Build Settings
Netlify should auto-detect these settings (already configured in netlify.toml):
- **Build command:** `npm run build`
- **Publish directory:** `dist`

### Step 4: Add Environment Variable
**CRITICAL: Before deploying, add your Gamma API key**

1. In Netlify, go to **Site configuration** → **Environment variables**
2. Click **"Add a variable"**
3. Add:
   - **Key:** `GAMMA_API_KEY`
   - **Value:** `sk-gamma-jDPPvsCCLwLW5zmphOZ4H5ZApoTj3CVwB7DcPtRQ`
4. Click **"Save"**

### Step 5: Deploy
1. Click **"Deploy"**
2. Wait 2-3 minutes for the build to complete
3. Your site will be live!

## Using the App

Once deployed, navigate to: `https://your-site-name.netlify.app/gamma-deck-builder`

Enter your training topic, select your Westgate theme, and generate presentations!

## Troubleshooting

If you get API errors:
- Verify the `GAMMA_API_KEY` environment variable is set correctly
- Check that your Gamma account has API access (Pro plan or higher)
- Make sure you've saved the environment variable and redeployed

## Features

- Generate training decks on any digital marketing topic
- Use your branded Westgate Resorts theme
- Automatic content structuring with title, TOC, sections, and end slide
- AI-generated professional images
- Customizable audience and tone
