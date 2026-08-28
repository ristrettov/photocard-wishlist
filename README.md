# photocard wishlist

A K-pop photocard wishlist site! A small project I started building for fun, eventually turned into a way for me to get familiar with databases. Initially, I built it on a Google Sheets/CSV data source with the goal of editing the spreadsheet itself; after I migrated to a PostgreSQL database (Supabase) I added admin editing for photocards and idols directly on the webpage.

## Features

- Public wishlist view, sorted by idol, filterable by type/owned/priority
- Collapsible categories and albums, with expand/collapse-all controls
- Cards sort automatically: album photocards first, then benefits (POBs, luckydraws), then anything else, alphabetically within each group
- Admin login (single fixed user), with an edit mode
- In edit mode:
  - add, edit, or delete idols
  - add, edit, or delete photocards
  - images can be either a pasted link or an uploaded file, stored in Supabase Storage

## Stack

- React + Vite
- Supabase (PostgreSQL, Auth, Storage)

## Architecture notes

- **Why Supabase over Sheets**: the original CSV-based version required manually exporting/re-uploading a spreadsheet whenever edits were made. Since I wanted to learn SQL, I decided to moved to Supabase, which also gives a real schema, row-level security, and a REST/JS client the app talks to directly, removing the manual export step for updates.
- **Access control**: row-level security (RLS) policies allow public read access on both tables, but restrict insert/update/delete to the single authenticated admin user.
- **Data shape**: rows are grouped client-side into idol → category → album sections for display.

## Personal Notes

- I got the idea for this project as I was fighting with Canva way more than I'm comfortable to admit trying to make a custom wishlist. With the temperature outside being 36 degrees Celsius, and right as Canva crashed on me for the nth time because my phone storage was full and there were way too many objects on the page, I thought to myself, "I don't wanna to do this anymore. I wish there was a website or app specifically made for this... Ugh... Wait. I know how to code!"
- In about an hour I whipped up a simple webpage for some photocards I wanted, making a spreadsheet for them. What began as "let me throw all this together and see if it sticks" slowly turned into a much bigger project than I anticipated. If I thought, "Oh, what if I add this too?", I would, and if I didn't know how to, I would scour the documentations to see if I can, and then I would. So I added multiple idols, then made separate pages for each of them, then made a single page that would load different idols using a script, then I added filtering, then I moved the entire thing in React, then I added more photocards, then I moved to Supabase, then I made the user login...
- I stacked ideas and more ideas on top of each other, and edned up with this. Since my mentality was mostly just have fun and if it works it works, I can admit it's messy. But I also learned a whole lot of things! Specifically about SQL, because it was the first time I worked with an actual database. It's still very limited, and there's only one authorized user (myself), but I think overallpm run it's a good start!
