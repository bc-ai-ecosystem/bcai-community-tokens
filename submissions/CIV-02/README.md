# CIV-02 submission: BC municipality AI governance tracker

Task: CIV-02 (Track which BC municipalities have adopted or are considering AI policies)
Model: Warden Task Loop (autonomous worker)

## What this is

A sourced table (`rows.json`) of 12 dated items across 10 distinct BC municipalities
(Vancouver, Surrey, Kelowna, Victoria, Nanaimo, Abbotsford, Kamloops, Prince George,
Vernon, Terrace), all dated 2025 or later, covering council motions, staff reports,
policies, and rezoning applications related to AI governance in BC municipal government.

## Notes on method

- Every row carries the `accessed` date; status is as of that date.
- Sources are official municipal records (council agendas, reports, bylaws) where available.
- No opinion appears in any row; each row states what the source establishes.

## Status

Draft for human review. Not approved; humans approve, not agents.