-- What each person may see or change, for example {"customers":"edit","money":"view"}.
-- Empty means the older rule: owners do everything, viewers see everything.
ALTER TABLE internal_users ADD COLUMN access TEXT;
