# Deployment Guide - Ungecutted AI Platform

## 🚀 Production Deployment

### Voraussetzungen

1. **Supabase Production-Projekt**
2. **Vercel/Netlify Account** (für Frontend)
3. **Stripe Account** (für Billing)
4. **OpenAI API Key** (Production)

### Schritt 1: Supabase Setup

1. Erstelle ein neues Supabase-Projekt für Production
2. Führe `database/schema_complete.sql` im SQL Editor aus
3. Notiere dir:
   - Project URL
   - Anon Key
   - Service Role Key (für Admin-Operationen)

### Schritt 2: Frontend Deployment (Vercel)

1. **Repository verbinden**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Login
   vercel login
   
   # Deploy
   vercel
   ```

2. **Umgebungsvariablen in Vercel setzen**:
   - `VITE_SUPABASE_URL` → Deine Supabase URL
   - `VITE_SUPABASE_ANON_KEY` → Dein Supabase Anon Key
   - `VITE_OPENAI_API_KEY` → Dein OpenAI API Key
   - `VITE_MCP_SERVER_URL` → (Optional) MCP Server URL

3. **Build Settings**:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`

### Schritt 3: Stripe Integration

1. **Stripe Account erstellen**: https://stripe.com
2. **API Keys holen**: Dashboard → Developers → API Keys
3. **Webhook einrichten**:
   - Webhook URL: `https://deine-domain.com/api/webhooks/stripe`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

4. **Supabase Edge Function für Webhooks** (Optional):
   ```typescript
   // supabase/functions/stripe-webhook/index.ts
   import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
   
   serve(async (req) => {
     // Handle Stripe webhook
   })
   ```

### Schritt 4: Domain & SSL

1. **Custom Domain in Vercel**:
   - Settings → Domains
   - Domain hinzufügen
   - DNS-Einträge konfigurieren

2. **SSL**: Automatisch von Vercel

### Schritt 5: Monitoring

1. **Sentry Setup** (Error Tracking):
   ```bash
   npm install @sentry/react
   ```

2. **Analytics** (Optional):
   - PostHog
   - Google Analytics
   - Plausible

### Schritt 6: Performance-Optimierung

1. **Code-Splitting**: Bereits implementiert via React Router
2. **Image Optimization**: Verwende Next.js Image oder ähnlich
3. **Caching**: 
   - Service Worker für Offline-Support
   - Supabase Query Caching

### Schritt 7: Testing

1. **Production-Tests**:
   - User-Registrierung
   - Login/Logout
   - Subscription-Flow
   - Payment-Processing
   - Admin-Features

2. **Performance-Tests**:
   - Lighthouse Score
   - Core Web Vitals
   - Load Testing

## 🔒 Security Checklist

- [ ] RLS Policies aktiviert
- [ ] API Keys in Environment Variables
- [ ] CORS konfiguriert
- [ ] Rate Limiting aktiviert
- [ ] Content Security Policy (CSP)
- [ ] HTTPS erzwungen
- [ ] Sensitive Daten verschlüsselt

## 📊 Post-Deployment

1. **Monitoring einrichten**
2. **Error Tracking aktivieren**
3. **Analytics konfigurieren**
4. **Backup-Strategie definieren**
5. **Documentation aktualisieren**

## 🆘 Troubleshooting

### Common Issues

**Problem**: RLS Policies blockieren Zugriff
**Lösung**: Prüfe Policies in Supabase, stelle sicher dass `is_admin()` und `is_member()` Functions existieren

**Problem**: Stripe Webhooks funktionieren nicht
**Lösung**: Prüfe Webhook-URL, Stripe-Signatur-Verifizierung

**Problem**: OpenAI API Errors
**Lösung**: Prüfe API Key, Rate Limits, Quotas

---

**Viel Erfolg beim Deployment! 🚀**

