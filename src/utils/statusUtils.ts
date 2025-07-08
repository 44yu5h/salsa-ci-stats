// TODO: Extend it to handle detailed_status, for example:
// https://salsa.debian.org/api/v4/projects/9695/pipelines/759928/
//   "detailed_status": {
//   "icon": "status_warning",
//   "text": "Warning",
//   "label": "passed with warnings",
//   "group": "success-with-warnings",
//   "tooltip": "passed",
//   "has_details": true,
//   "details_path": "/debian/grep/-/pipelines/759928",
//   "illustration": null,
//   "favicon": "/assets/ci_favicons/favicon_status_success-8451333011eee8ce9f2ab25dc487fe24a8758c694827a582f17f42b0a90446a2.png"
// },
// or for jobs check "allow_failure"

export type CIStatus =
  | 'failed'
  | 'success'
  | 'canceled'
  | 'manual'
  | 'created'
  | 'pending'
  | 'running'
  | 'skipped'
  | 'warning';

export const mapCIStatus = (status: string | undefined): CIStatus => {
  // TODO: Handle warning, skipped, etc statuses
  return (status?.toLowerCase() as CIStatus) ?? 'created';
};
