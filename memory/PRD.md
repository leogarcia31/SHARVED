# Sharved - Product Requirements Document

## Overview
Sharved is a mobile platform for collectors combining:
- Social network (engagement)
- Collection management (utility)
- Marketplace (monetization)
- AI (differentiation)

## Tech Stack
- **Frontend**: Expo React Native with expo-router
- **Backend**: FastAPI with MongoDB
- **Auth**: Emergent Google OAuth
- **AI**: Gemini Vision (Phase 2)

## Design System
- **Primary Color**: White (#FFFFFF)
- **Secondary Color**: Blue (#2563EB)
- **Mode**: Light mode primary, dark mode optional
- **Style**: Minimalist, premium feel

## Navigation (5 Tabs)
1. Home (Feed)
2. Collection
3. Add (Scan/Manual)
4. Marketplace
5. Profile

## Phase 1 (MVP)
- [x] Authentication (Google OAuth)
- [ ] Navigation with 5 tabs
- [ ] Feed with posts
- [ ] Collection management
- [ ] Manual item addition
- [ ] Basic profile

## Phase 2
- [ ] AI Scan (Gemini Vision)
- [ ] Marketplace
- [ ] Price estimation

## Phase 3
- [ ] Advanced AI
- [ ] Premium features
- [ ] Notifications

## Data Models

### User
- user_id (UUID)
- email
- name
- picture
- bio
- created_at

### Item (Collectible)
- id
- user_id
- name
- category
- images (base64 array)
- description
- purchase_price
- current_value
- rarity_score
- condition (enum)
- date_added
- price_history (array)
- tags

### Post
- id
- user_id
- type (image/video/collection)
- content
- images
- likes_count
- comments_count
- created_at

### Collection
- id
- user_id
- name
- items (array of item_ids)
- created_at