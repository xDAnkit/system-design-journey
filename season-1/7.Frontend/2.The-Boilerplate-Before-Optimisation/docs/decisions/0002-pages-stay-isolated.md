# 0002 Pages stay isolated

Status: Accepted
Date: 2026-12-12

## Context

Cart needs a small part of Checkout. Order details needs one row style from Order list. The easy move is to import the other page. After a few months every page depends on every other page, and no page can be loaded alone.

## Decision

A page may not import another page. Three exits:

| Need | Move it to |
|---|---|
| a visual block used by two pages | `components/organisms` |
| a layout used by two pages | `components/templates` |
| shared logic | `hooks` or `utils` |

Parts used by one page only stay in `pages/<Name>/Parts/`. A part that gains a second user moves up in the same change.

## Consequences

| Good | Cost |
|---|---|
| a page can be lazy loaded and deleted alone | a new shared organism must be created early |
| renames do not spread across routes | one extra folder for the first shared use |

## Alternatives rejected

| Option | Why not |
|---|---|
| allow page imports with a review note | the note is never read after week two |
| a shared `common/` folder | it becomes the dumping ground for everything |
| copy the block into both pages | two copies drift, then one is fixed |
