import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowLeft, ArrowRight, Bell, CalendarDays, Check, CheckCircle2,
  ChevronDown, Clock3, Compass, Heart, Home, Languages, LogOut, MapPin,
  Menu, MessageCircle, Mic, Navigation, Plus, Shield, ShieldCheck, Siren,
  Sparkles, Stethoscope, UserRound, Users, Volume2, X,
} from "lucide-react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { createClient } from "@supabase/supabase-js";

const sbUrl = import.meta.env.VITE_SUPABASE_URL;
const sbKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = sbUrl && sbKey ? createClient(sbUrl, sbKey) : null;
const STORAGE = "careconnect-demo-v1";
const SESSION = "careconnect-session-v1";
const statuses = ["Pending", "Accepted", "Volunteer Assigned", "In Progress", "Completed"];
const categories = ["Medicines", "Groceries", "Hospital visit", "Transportation", "Other"];
const initialState = { users: [], requests: [], reminders: [], alerts: [], notifications: [], feedback: [], invites: [], links: [] };
const roleLabels = { elderly: "Older adult", family: "Family member", volunteer: "Volunteer", admin: "Admin" };
const english = {
  home: "Home", about: "About us", dashboard: "Dashboard", requests: "My requests", medicines: "Medicine reminders",
  map: "Nearby help", notifications: "Notifications", profile: "Profile & settings", feedback: "Feedback",
  volunteerCheck: "Volunteer verification", assistance: "Request assistance", emergency: "Emergency SOS",
  overview: "Here for you, every day.", subtitle: "A little help nearby can make all the difference.",
  newRequest: "Request help", requestMedicines: "Get medicines", requestGroceries: "Get groceries",
  hospital: "Hospital visit", transport: "Get a ride", speak: "Speak for help", myRequests: "My requests",
  reminders: "Medicine reminders", family: "Contact family", urgent: "Need urgent help?",
  urgentText: "Send an SOS alert to your family, nearby volunteers and CareConnect admin.",
  sendSos: "Send SOS alert", requestTitle: "What do you need help with?", description: "Tell us a little more",
  location: "Your location", submit: "Send request", cancel: "Cancel", pending: "Pending", accepted: "Accepted",
  assigned: "Volunteer assigned", inProgress: "In progress", completed: "Completed", normal: "Normal",
  medium: "Medium", high: "High", critical: "Critical", all: "All", available: "Available for requests",
  unavailable: "Not available", accept: "Accept request", reject: "Decline", start: "Start visit",
  complete: "Mark complete", addReminder: "Add reminder", medicineName: "Medicine name", dosage: "Dosage",
  time: "Reminder time", frequency: "Frequency", daily: "Every day", weekly: "Every week",
  save: "Save changes", delete: "Delete", edit: "Edit", noRequests: "Nothing here yet",
  noRequestsHint: "When you ask for help, your requests will appear here.", language: "Language",
  english: "English", kannada: "ಕನ್ನಡ", signIn: "Sign in", signUp: "Create account",
  signOut: "Sign out", password: "Password", email: "Email address", name: "Your name", role: "I am a…",
  loginTitle: "Welcome back", registerTitle: "Let’s get you connected", demo: "Try local demo",
  login: "Sign in", createAccount: "Create my account", aboutTitle: "A caring community, closer to home",
  aboutText: "CareConnect brings older adults, family members and trusted local volunteers together for everyday support.",
  admin: "Admin", volunteer: "Volunteer", elder: "Older adult", familyRole: "Family member",
  linkedPerson: "Older adult’s email", link: "Link family member", linked: "Connected family",
  volunteerStatus: "Your verification", verified: "Verified", waiting: "Waiting for admin review",
  verifyDetails: "Tell us about yourself", submitVerification: "Send for verification",
  sosNotice: "This prototype sends in-app alerts only. It does not contact emergency services.",
  alertConfirmation: "Send an SOS alert now? Your linked family, nearby verified volunteers and CareConnect admin will be notified.",
  confirm: "Yes, send SOS", close: "Close", success: "All done", error: "Something went wrong",
  loading: "Please wait…", notificationEmpty: "You’re all caught up.", rating: "How was your experience?",
  comment: "Share a few words (optional)", submitFeedback: "Send feedback", highContrast: "High contrast",
  mapHelp: "Approximate community support area. Exact addresses are only shared with assigned helpers.",
  currentLocation: "Use my current location", manualLocation: "Or enter a nearby area", address: "Street or area",
  priority: "Priority", distance: "Distance", volunteerDetails: "Volunteer details", noVolunteer: "No assigned volunteer yet",
  stats: "Community overview", users: "People", openRequests: "Open requests", activeAlerts: "Active SOS alerts",
  review: "Review volunteers", approve: "Approve", rejectVolunteer: "Reject", markRead: "Mark as read",
  reminderDue: "Medicine reminder", requestSubmitted: "Your request has been sent.",
  sosSent: "Your family and support team have been alerted.", permissionDenied: "Location unavailable. Please enter your area.",
  welcome: "A little care goes a long way.", loginNeeded: "Please sign in to continue.",
  requestEmpty: "Tell us briefly what would help.", deleteConfirm: "Are you sure you want to delete this reminder?",
  helpVoice: "Try saying “medicine”, “groceries”, “hospital” or “emergency”.",
  back: "Back", helpOptions: "HERE WHEN YOU NEED US", whatHelp: "What can we help with?",
  allHelp: "All ways to get help", requestAssistanceDesc: "Choose what you need, and we’ll find the right person to help.",
  supportRequest: "Request a helping hand", privateLocation: "Your exact location is only shown to the person helping you.",
  chooseHelp: "Type of help", scheduleTitle: "Scheduled medicines", comingUp: "COMING UP",
  currentLocationAdded: "Current location added", mapActivity: "Nearby activity", localSupport: "COMMUNITY SUPPORT",
  shareLocation: "Share your location", allowGps: "Allow GPS to see nearby community support.",
  noRequestsArea: "No requests in this area yet", newRequests: "New requests will appear when they're shared.",
  verifyNeeded: "Verification needed.", verifyBeforeRequests: "Only admin-verified volunteers can accept requests. Complete your profile and submit for review.",
  readyToHelp: "Small acts. Big impact.", requestsReady: "Requests from your community are ready when you are.",
  seeNearby: "See nearby requests", keepingLoop: "KEEPING YOU IN THE LOOP", readyRequests: "Requests nearby",
  helpYouToday: "A little help with everyday things", welcomeCare: "YOUR CARE, AT A GLANCE",
  feedbackCare: "Your thoughts help us make CareConnect kinder and easier for everyone.",
  memberEmail: "Older adult’s email", incorrectCode: "That invite code isn’t valid. Please check with your family member.",
  connected: "You’re now connected to your family member.", profileSaved: "Your profile has been updated.",
  reminderSaved: "Medicine reminder saved.", noReminder: "No reminders just yet",
  reminderHint: "Add a medicine and we’ll help you remember.", notifOn: "Notifications on",
  enableNotif: "Enable notifications", browserNotifUnavailable: "Browser notifications are not supported here. On-screen reminders are still available.",
  permissionMicrophone: "Microphone permission is needed. You can use the buttons instead.",
  voiceUnavailable: "Voice input isn’t available in this browser. Please use the large buttons above.",
  voiceNotRecognized: "I didn’t recognize that. Try “medicine”, “groceries”, “hospital” or “emergency”.",
  accountType: "ACCOUNT TYPE", signUpHint: "Tell us a little about yourself to get started.",
  signInHint: "Sign in to stay connected with your care community.", demoBanner: "Local demo mode",
  demoDescription: "changes stay in this browser. Add Supabase keys for secure accounts and shared data.",
  currentLocationUnavailable: "Location unavailable. Please enter your area.",
  medicineExample: "For example: Please pick up my prescription from the pharmacy.",
  urgentRequest: "Need urgent help?", urgentExplanation: "Send an SOS alert to your family, nearby volunteers and CareConnect admin.",
  emergencyConfirm: "Send an SOS alert now? Your linked family, nearby verified volunteers and CareConnect admin will be notified.",
  noLocationSos: "No GPS location — your family can still be notified",
  locationAttached: "Current location attached", emergencyMessage: "What kind of help do you need?",
  sosNeedsHelp: "needs urgent help", manualArea: "Street or area", mapLocationPrivacy: "Approximate community support area. Exact addresses are only shared with assigned helpers.",
  verifiedVolunteer: "Verified volunteer", startVisit: "Start visit",
  other: "Other", typeMedicines: "Medicines", typeGroceries: "Groceries",
  typeHospital: "Hospital visit", typeTransport: "Transportation",
  heroEyebrow: "A KINDER KIND OF CARE", heroLine: "Right around the corner.",
  landingDescription: "CareConnect makes it easy to ask for a helping hand — from a trusted neighbour, family member or local volunteer.",
  existingAccount: "I already have an account", trustedPeople: "Care, from people nearby",
  trustedTagline: "Support you can feel good about", communityFirst: "Community first",
  communityFirstSub: "People who care, nearby", verifiedHelpers: "Verified helpers",
  verifiedHelpersSub: "Trusted support, always", madeForEveryone: "Made for everyone",
  madeForEveryoneSub: "Simple, thoughtful, accessible", serviceEyebrow: "A LITTLE HELP WITH EVERYDAY THINGS",
  serviceHeadline: "Support that fits your day.", serviceSub: "From the small errands to the important moments, we’ll help you find your people.",
  medicineService: "A pharmacy pickup, right on time.", groceryService: "Fresh essentials brought to you.",
  hospitalService: "A friendly face for your appointment.", rideService: "A safe ride when you need one.",
  joinCommunity: "YOUR COMMUNITY IS HERE", joinHeadline: "Help is closer than you think.",
  joinDescription: "Join CareConnect and make everyday life a little easier.", getStarted: "Get started",
  signInSecurity: "Your account is protected by Supabase authentication.",
  enterName: "e.g. Maya Rao", passwordHint: "At least 8 characters",
  help: "Help", locationUnshared: "Location not provided", assignedLocation: "Location shared with assigned helper",
  requestsDesc: "Follow each request and see when help is on its way.",
  volunteerRequestsDesc: "Requests shared by your community are shown here.",
  volunteerReviewDesc: "Review volunteer profiles before they can accept assistance requests.",
  volunteerSubmitDesc: "Share a little about yourself so your community can know you’re a trusted helper.",
  medicineDesc: "Keep medicines and their reminders together in one easy place.",
  feedbackDesc: "Your thoughts help us make CareConnect kinder and easier for everyone.",
  adminEmergency: "Community SOS alerts", personalAlerts: "Recent alerts",
  localCommunity: "Your community is here", approximateLocation: "Approximate GPS location shared with support team",
  memberNeedsHelp: "needs urgent help", requestOwner: "Community member",
  reviewNeeded: "Verification needed", connectedFamily: "Connected family",
  addressManaged: "Email is managed by your sign-in provider.",
  memberSearch: "Search by name or email", allRoles: "All roles", userAccounts: "accounts",
  noAccountFound: "No accounts found", changeSearch: "Try changing your search or role filter.",
  noFeedbackYet: "No feedback yet", feedbackAppears: "Feedback from users will appear here.",
  feedbackReceived: "Feedback received", total: "total", reportTitle: "Feedback & reports",
  active: "Active", resolve: "Resolve", linkedFamilyLabel: "Connected family",
  linkedFamilyInvite: "Share a secure invite code with your family member so they can stay in the loop.",
  familyJoinHint: "Enter the invite code shared by your older family member to connect your accounts.",
  connectedTo: "You’re now connected to your family member.",
  reminderExample: "e.g. Vitamin D", dosageExample: "e.g. 1 tablet",
  browserReminderNotice: "Reminders appear on screen. Browser notifications need your permission and this page to be open.",
  notificationDescription: "Stay informed when someone needs you or your request changes.",
  notificationsEmptyDescription: "We’ll let you know when there’s something new.",
  carePromptTitle: "Every voice makes us better.",
  carePromptText: "We read every note with care. Thank you for helping build a more connected community.",
  profileDescription: "Keep your details up to date and choose how CareConnect works for you.",
  communityAboutTitle: "A caring community, closer to home",
  communityAboutText: "CareConnect brings older adults, family members and trusted local volunteers together for everyday support.",
  inviteCode: "Invite code", familySectionEyebrow: "CARE GOES BOTH WAYS", rolesAll: "All roles",
  areaSearch: "Enter a nearby area", searchArea: "Find this area on the map",
  areaSearchPrivacy: "Enter a neighbourhood rather than your home address. The search is sent to OpenStreetMap.",
  areaNotFound: "We couldn't find that area. Try a nearby town or neighbourhood.",
  areaLookupFailed: "Area lookup is unavailable right now. Please try again.",
  familyLinkNeeded: "Connect an older family member in Profile before sending requests or SOS alerts.",
  completedRequest: "Completed request (optional)", noRequestSelected: "General CareConnect feedback",
  volunteerRatings: "Feedback & ratings", noRatings: "No feedback ratings yet",
  ratingCount: "ratings", averageRating: "Average rating",
};
const kannada = {
  home: "ಮುಖಪುಟ", about: "ನಮ್ಮ ಬಗ್ಗೆ", dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", requests: "ನನ್ನ ವಿನಂತಿಗಳು", medicines: "ಔಷಧ ನೆನಪುಗಳು",
  map: "ಹತ್ತಿರದ ಸಹಾಯ", notifications: "ಸೂಚನೆಗಳು", profile: "ವಿವರಗಳು ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳು", feedback: "ಅಭಿಪ್ರಾಯ",
  volunteerCheck: "ಸ್ವಯಂಸೇವಕರ ಪರಿಶೀಲನೆ", assistance: "ಸಹಾಯ ಕೇಳಿ", emergency: "ತುರ್ತು ಸಹಾಯ",
  overview: "ಪ್ರತಿದಿನ ನಿಮ್ಮ ಜೊತೆ.", subtitle: "ಹತ್ತಿರದ ಸಣ್ಣ ಸಹಾಯವೂ ದೊಡ್ಡ ಬದಲಾವಣೆ ತರಬಹುದು.",
  newRequest: "ಸಹಾಯ ಕೇಳಿ", requestMedicines: "ಔಷಧ ಪಡೆಯಿರಿ", requestGroceries: "ದಿನಸಿ ಪಡೆಯಿರಿ",
  hospital: "ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ", transport: "ವಾಹನ ಸಹಾಯ", speak: "ಮಾತನಾಡಿ ಸಹಾಯ ಕೇಳಿ", myRequests: "ನನ್ನ ವಿನಂತಿಗಳು",
  reminders: "ಔಷಧ ನೆನಪುಗಳು", family: "ಕುಟುಂಬವನ್ನು ಸಂಪರ್ಕಿಸಿ", urgent: "ತುರ್ತು ಸಹಾಯ ಬೇಕೇ?",
  urgentText: "ಕುಟುಂಬ, ಹತ್ತಿರದ ಸ್ವಯಂಸೇವಕರು ಮತ್ತು ಕೇರ್‌ಕನೆಕ್ಟ್ ನಿರ್ವಾಹಕರಿಗೆ SOS ಕಳುಹಿಸಿ.",
  sendSos: "SOS ಕಳುಹಿಸಿ", requestTitle: "ಯಾವ ಸಹಾಯ ಬೇಕು?", description: "ಸ್ವಲ್ಪ ವಿವರಿಸಿ",
  location: "ನಿಮ್ಮ ಸ್ಥಳ", submit: "ವಿನಂತಿ ಕಳುಹಿಸಿ", cancel: "ರದ್ದುಮಾಡಿ", pending: "ಬಾಕಿ ಇದೆ", accepted: "ಒಪ್ಪಿಕೊಳ್ಳಲಾಗಿದೆ",
  assigned: "ಸ್ವಯಂಸೇವಕರನ್ನು ನೇಮಿಸಲಾಗಿದೆ", inProgress: "ನಡೆಯುತ್ತಿದೆ", completed: "ಪೂರ್ಣಗೊಂಡಿದೆ", normal: "ಸಾಮಾನ್ಯ",
  medium: "ಮಧ್ಯಮ", high: "ಹೆಚ್ಚು", critical: "ತುರ್ತು", all: "ಎಲ್ಲವೂ", available: "ವಿನಂತಿಗಳಿಗೆ ಲಭ್ಯ",
  unavailable: "ಲಭ್ಯವಿಲ್ಲ", accept: "ವಿನಂತಿ ಒಪ್ಪಿಕೊಳ್ಳಿ", reject: "ನಿರಾಕರಿಸಿ", start: "ಸಹಾಯ ಪ್ರಾರಂಭಿಸಿ",
  complete: "ಪೂರ್ಣಗೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಿ", addReminder: "ನೆನಪು ಸೇರಿಸಿ", medicineName: "ಔಷಧದ ಹೆಸರು", dosage: "ಪ್ರಮಾಣ",
  time: "ನೆನಪಿನ ಸಮಯ", frequency: "ಎಷ್ಟು ಬಾರಿ", daily: "ಪ್ರತಿದಿನ", weekly: "ಪ್ರತಿ ವಾರ",
  save: "ಬದಲಾವಣೆ ಉಳಿಸಿ", delete: "ಅಳಿಸಿ", edit: "ಬದಲಾಯಿಸಿ", noRequests: "ಇನ್ನೂ ಏನೂ ಇಲ್ಲ",
  noRequestsHint: "ಸಹಾಯ ಕೇಳಿದಾಗ ನಿಮ್ಮ ವಿನಂತಿಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.", language: "ಭಾಷೆ",
  english: "English", kannada: "ಕನ್ನಡ", signIn: "ಲಾಗಿನ್", signUp: "ಖಾತೆ ತೆರೆಯಿರಿ",
  signOut: "ಲಾಗ್ ಔಟ್", password: "ಗುಪ್ತಪದ", email: "ಇಮೇಲ್ ವಿಳಾಸ", name: "ನಿಮ್ಮ ಹೆಸರು", role: "ನಾನು…",
  loginTitle: "ಮತ್ತೆ ಸ್ವಾಗತ", registerTitle: "ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸೋಣ", demo: "ಸ್ಥಳೀಯ ಡೆಮೊ ನೋಡಿ",
  login: "ಲಾಗಿನ್", createAccount: "ನನ್ನ ಖಾತೆ ತೆರೆಯಿರಿ", aboutTitle: "ನಿಮ್ಮ ಮನೆಯ ಹತ್ತಿರದ ಕಾಳಜಿಯ ಸಮುದಾಯ",
  aboutText: "ವಯೋವೃದ್ಧರು, ಕುಟುಂಬ ಮತ್ತು ಸ್ಥಳೀಯ ಸ್ವಯಂಸೇವಕರನ್ನು ದೈನಂದಿನ ಸಹಾಯಕ್ಕಾಗಿ ಕೇರ್‌ಕನೆಕ್ಟ್ ಒಟ್ಟುಗೂಡಿಸುತ್ತದೆ.",
  admin: "ನಿರ್ವಾಹಕರು", volunteer: "ಸ್ವಯಂಸೇವಕರು", elder: "ವಯೋವೃದ್ಧರು", familyRole: "ಕುಟುಂಬದವರು",
  linkedPerson: "ವಯೋವೃದ್ಧರ ಇಮೇಲ್", link: "ಕುಟುಂಬದವರನ್ನು ಜೋಡಿಸಿ", linked: "ಸಂಪರ್ಕಿತ ಕುಟುಂಬ",
  volunteerStatus: "ನಿಮ್ಮ ಪರಿಶೀಲನೆ", verified: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ", waiting: "ನಿರ್ವಾಹಕರ ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ",
  verifyDetails: "ನಿಮ್ಮ ಬಗ್ಗೆ ತಿಳಿಸಿ", submitVerification: "ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಿ",
  sosNotice: "ಈ ಮಾದರಿ ಆ್ಯಪ್ ಸೂಚನೆಗಳನ್ನು ಮಾತ್ರ ಕಳುಹಿಸುತ್ತದೆ. ತುರ್ತು ಸೇವೆಗಳಿಗೆ ಕರೆ ಮಾಡುವುದಿಲ್ಲ.",
  alertConfirmation: "ಈಗ SOS ಕಳುಹಿಸಬೇಕೇ? ಕುಟುಂಬ, ಹತ್ತಿರದ ಪರಿಶೀಲಿತ ಸ್ವಯಂಸೇವಕರು ಮತ್ತು ನಿರ್ವಾಹಕರಿಗೆ ತಿಳಿಸಲಾಗುತ್ತದೆ.",
  confirm: "ಹೌದು, SOS ಕಳುಹಿಸಿ", close: "ಮುಚ್ಚಿ", success: "ಆಯಿತು", error: "ದೋಷ ಸಂಭವಿಸಿದೆ",
  loading: "ದಯವಿಟ್ಟು ನಿರೀಕ್ಷಿಸಿ…", notificationEmpty: "ಹೊಸ ಸೂಚನೆಗಳಿಲ್ಲ.", rating: "ನಿಮ್ಮ ಅನುಭವ ಹೇಗಿತ್ತು?",
  comment: "ಕೆಲವು ಮಾತುಗಳನ್ನು ಬರೆಯಿರಿ (ಐಚ್ಛಿಕ)", submitFeedback: "ಅಭಿಪ್ರಾಯ ಕಳುಹಿಸಿ", highContrast: "ಹೆಚ್ಚಿನ ಕಾಂಟ್ರಾಸ್ಟ್",
  mapHelp: "ಇದು ಅಂದಾಜು ಸಹಾಯ ಪ್ರದೇಶ. ನಿಖರ ವಿಳಾಸವನ್ನು ನೇಮಿಸಿದ ಸಹಾಯಕರಿಗೆ ಮಾತ್ರ ತೋರಿಸಲಾಗುತ್ತದೆ.",
  currentLocation: "ನನ್ನ ಸ್ಥಳ ಬಳಸಿ", manualLocation: "ಅಥವಾ ಹತ್ತಿರದ ಪ್ರದೇಶ ಬರೆಯಿರಿ", address: "ರಸ್ತೆ ಅಥವಾ ಪ್ರದೇಶ",
  priority: "ಆದ್ಯತೆ", distance: "ದೂರ", volunteerDetails: "ಸ್ವಯಂಸೇವಕರ ವಿವರ", noVolunteer: "ಇನ್ನೂ ಯಾರನ್ನೂ ನೇಮಿಸಿಲ್ಲ",
  stats: "ಸಮುದಾಯದ ವಿವರ", users: "ಜನರು", openRequests: "ತೆರೆದ ವಿನಂತಿಗಳು", activeAlerts: "SOS ಎಚ್ಚರಿಕೆಗಳು",
  review: "ಸ್ವಯಂಸೇವಕರ ಪರಿಶೀಲನೆ", approve: "ಒಪ್ಪಿಗೆ", rejectVolunteer: "ನಿರಾಕರಿಸಿ", markRead: "ಓದಲಾಗಿದೆ ಎಂದು ಗುರುತು",
  reminderDue: "ಔಷಧದ ನೆನಪು", requestSubmitted: "ನಿಮ್ಮ ವಿನಂತಿ ಕಳುಹಿಸಲಾಗಿದೆ.",
  sosSent: "ನಿಮ್ಮ ಕುಟುಂಬ ಮತ್ತು ಸಹಾಯ ತಂಡಕ್ಕೆ ತಿಳಿಸಲಾಗಿದೆ.", permissionDenied: "ಸ್ಥಳ ಸಿಗಲಿಲ್ಲ. ನಿಮ್ಮ ಪ್ರದೇಶ ಬರೆಯಿರಿ.",
  welcome: "ಸಣ್ಣ ಕಾಳಜಿಯೂ ದೊಡ್ಡ ಸಹಾಯ.", loginNeeded: "ಮುಂದುವರಿಯಲು ಲಾಗಿನ್ ಮಾಡಿ.",
  requestEmpty: "ಯಾವ ಸಹಾಯ ಬೇಕೆಂದು ಸ್ವಲ್ಪ ಬರೆಯಿರಿ.", deleteConfirm: "ಈ ಔಷಧ ನೆನಪನ್ನು ಅಳಿಸಬೇಕೇ?",
  helpVoice: "“ಔಷಧ”, “ದಿನಸಿ”, “ಆಸ್ಪತ್ರೆ” ಅಥವಾ “ತುರ್ತು” ಎಂದು ಹೇಳಿ.",
  back: "ಹಿಂದೆ", helpOptions: "ನಿಮಗೆ ಸಹಾಯ ಬೇಕಾದಾಗ", whatHelp: "ನಾವು ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
  allHelp: "ಎಲ್ಲಾ ಸಹಾಯಗಳು", requestAssistanceDesc: "ನಿಮಗೆ ಬೇಕಾದ ಸಹಾಯ ಆಯ್ಕೆಮಾಡಿ. ಸರಿಯಾದ ವ್ಯಕ್ತಿಯನ್ನು ಹುಡುಕುತ್ತೇವೆ.",
  supportRequest: "ಸಹಾಯ ಕೇಳಿ", privateLocation: "ನಿಮಗೆ ಸಹಾಯ ಮಾಡುವವರಿಗೆ ಮಾತ್ರ ನಿಮ್ಮ ನಿಖರ ಸ್ಥಳ ಕಾಣುತ್ತದೆ.",
  chooseHelp: "ಸಹಾಯದ ವಿಧ", scheduleTitle: "ನಿಗದಿತ ಔಷಧಗಳು", comingUp: "ಮುಂದೆ",
  currentLocationAdded: "ನಿಮ್ಮ ಸ್ಥಳ ಸೇರಿಸಲಾಗಿದೆ", mapActivity: "ಹತ್ತಿರದ ಚಟುವಟಿಕೆ", localSupport: "ಸಮುದಾಯದ ಸಹಾಯ",
  shareLocation: "ನಿಮ್ಮ ಸ್ಥಳ ಹಂಚಿಕೊಳ್ಳಿ", allowGps: "ಹತ್ತಿರದ ಸಹಾಯ ನೋಡಲು GPS ಅನುಮತಿಸಿ.",
  noRequestsArea: "ಈ ಪ್ರದೇಶದಲ್ಲಿ ಇನ್ನೂ ವಿನಂತಿಗಳಿಲ್ಲ", newRequests: "ಹೊಸ ವಿನಂತಿಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
  verifyNeeded: "ಪರಿಶೀಲನೆ ಅಗತ್ಯ.", verifyBeforeRequests: "ನಿರ್ವಾಹಕರ ಪರಿಶೀಲನೆಯ ನಂತರವೇ ವಿನಂತಿ ಒಪ್ಪಿಕೊಳ್ಳಬಹುದು. ನಿಮ್ಮ ವಿವರಗಳನ್ನು ನೀಡಿ.",
  readyToHelp: "ಸಣ್ಣ ಸಹಾಯ. ದೊಡ್ಡ ಬದಲಾವಣೆ.", requestsReady: "ನಿಮ್ಮ ಸಮುದಾಯದ ವಿನಂತಿಗಳು ಇಲ್ಲಿ ಕಾಣುತ್ತವೆ.",
  seeNearby: "ಹತ್ತಿರದ ವಿನಂತಿ ನೋಡಿ", keepingLoop: "ನಿಮಗೆ ತಿಳಿಸುತ್ತೇವೆ", readyRequests: "ಹತ್ತಿರದ ವಿನಂತಿಗಳು",
  helpYouToday: "ದೈನಂದಿನ ಕೆಲಸಗಳಿಗೆ ಸಹಾಯ", welcomeCare: "ನಿಮ್ಮ ಸಹಾಯದ ವಿವರ",
  feedbackCare: "ಕೇರ್‌ಕನೆಕ್ಟ್ ಅನ್ನು ಇನ್ನಷ್ಟು ಸುಲಭ ಮತ್ತು ಕಾಳಜಿಯುತವಾಗಿಸಲು ನಿಮ್ಮ ಅಭಿಪ್ರಾಯ ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
  memberEmail: "ವಯೋವೃದ್ಧರ ಇಮೇಲ್", incorrectCode: "ಈ ಆಹ್ವಾನ ಕೋಡ್ ಸರಿಯಿಲ್ಲ. ಕುಟುಂಬದವರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.",
  connected: "ನಿಮ್ಮ ಕುಟುಂಬದವರ ಜೊತೆ ಸಂಪರ್ಕವಾಗಿದೆ.", profileSaved: "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.",
  reminderSaved: "ಔಷಧದ ನೆನಪು ಉಳಿಸಲಾಗಿದೆ.", noReminder: "ಇನ್ನೂ ನೆನಪುಗಳಿಲ್ಲ",
  reminderHint: "ಔಷಧ ಸೇರಿಸಿ. ಸಮಯ ಬಂದಾಗ ನೆನಪಿಸುತ್ತೇವೆ.", notifOn: "ಸೂಚನೆಗಳು ಆನ್",
  enableNotif: "ಸೂಚನೆಗಳನ್ನು ಆನ್ ಮಾಡಿ", browserNotifUnavailable: "ಈ ಬ್ರೌಸರ್ ಸೂಚನೆ ನೀಡುವುದಿಲ್ಲ. ಪರದೆಯ ಮೇಲೆ ನೆನಪಿಸುತ್ತೇವೆ.",
  permissionMicrophone: "ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ಬೇಕು. ಬದಲಾಗಿ ಬಟನ್ ಬಳಸಿ.",
  voiceUnavailable: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸಹಾಯ ಇಲ್ಲ. ಮೇಲಿನ ದೊಡ್ಡ ಬಟನ್‌ಗಳನ್ನು ಬಳಸಿ.",
  voiceNotRecognized: "ಅರ್ಥವಾಗಲಿಲ್ಲ. “ಔಷಧ”, “ದಿನಸಿ”, “ಆಸ್ಪತ್ರೆ” ಅಥವಾ “ತುರ್ತು” ಎಂದು ಹೇಳಿ.",
  accountType: "ಖಾತೆಯ ವಿಧ", signUpHint: "ಪ್ರಾರಂಭಿಸಲು ನಿಮ್ಮ ಬಗ್ಗೆ ಸ್ವಲ್ಪ ತಿಳಿಸಿ.",
  signInHint: "ನಿಮ್ಮ ಆರೈಕೆ ಸಮುದಾಯದ ಜೊತೆ ಸಂಪರ್ಕದಲ್ಲಿರಲು ಲಾಗಿನ್ ಮಾಡಿ.", demoBanner: "ಸ್ಥಳೀಯ ಡೆಮೊ",
  demoDescription: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ. ಸುರಕ್ಷಿತ ಖಾತೆ ಮತ್ತು ಹಂಚಿದ ಮಾಹಿತಿಗೆ Supabase ಕೀ ಸೇರಿಸಿ.",
  currentLocationUnavailable: "ಸ್ಥಳ ಸಿಗಲಿಲ್ಲ. ನಿಮ್ಮ ಪ್ರದೇಶ ಬರೆಯಿರಿ.",
  medicineExample: "ಉದಾಹರಣೆ: ಔಷಧಾಲಯದಿಂದ ನನ್ನ ಔಷಧ ತಂದುಕೊಡಿ.",
  urgentRequest: "ತುರ್ತು ಸಹಾಯ ಬೇಕೇ?", urgentExplanation: "ಕುಟುಂಬ, ಹತ್ತಿರದ ಸ್ವಯಂಸೇವಕರು ಮತ್ತು ಕೇರ್‌ಕನೆಕ್ಟ್ ನಿರ್ವಾಹಕರಿಗೆ SOS ಕಳುಹಿಸಿ.",
  emergencyConfirm: "ಈಗ SOS ಕಳುಹಿಸಬೇಕೇ? ಕುಟುಂಬ, ಹತ್ತಿರದ ಪರಿಶೀಲಿತ ಸ್ವಯಂಸೇವಕರು ಮತ್ತು ನಿರ್ವಾಹಕರಿಗೆ ತಿಳಿಸಲಾಗುತ್ತದೆ.",
  noLocationSos: "GPS ಸ್ಥಳ ಇಲ್ಲ — ಆದರೂ ಕುಟುಂಬಕ್ಕೆ ತಿಳಿಸಲಾಗುತ್ತದೆ",
  locationAttached: "ಪ್ರಸ್ತುತ ಸ್ಥಳ ಸೇರಿಸಲಾಗಿದೆ", emergencyMessage: "ಯಾವ ರೀತಿಯ ಸಹಾಯ ಬೇಕು?",
  sosNeedsHelp: "ತುರ್ತು ಸಹಾಯ ಬೇಕಾಗಿದೆ", manualArea: "ರಸ್ತೆ ಅಥವಾ ಪ್ರದೇಶ", mapLocationPrivacy: "ಇದು ಅಂದಾಜು ಸಹಾಯ ಪ್ರದೇಶ. ನಿಖರ ವಿಳಾಸವನ್ನು ನೇಮಿಸಿದ ಸಹಾಯಕರಿಗೆ ಮಾತ್ರ ತೋರಿಸಲಾಗುತ್ತದೆ.",
  verifiedVolunteer: "ಪರಿಶೀಲಿತ ಸ್ವಯಂಸೇವಕರು", startVisit: "ಸಹಾಯ ಪ್ರಾರಂಭಿಸಿ",
  other: "ಇತರೆ", typeMedicines: "ಔಷಧ", typeGroceries: "ದಿನಸಿ",
  typeHospital: "ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ", typeTransport: "ವಾಹನ ಸಹಾಯ",
  heroEyebrow: "ಕಾಳಜಿಯ ಆರೈಕೆ", heroLine: "ನಿಮ್ಮ ಮನೆಯ ಹತ್ತಿರವೇ.",
  landingDescription: "ನಂಬಿಕೆಯ ನೆರೆಹೊರೆಯವರು, ಕುಟುಂಬದವರು ಅಥವಾ ಸ್ಥಳೀಯ ಸ್ವಯಂಸೇವಕರಿಂದ ಸಹಾಯ ಕೇಳುವುದು ಸುಲಭ.",
  existingAccount: "ನನಗೆ ಖಾತೆ ಇದೆ", trustedPeople: "ಹತ್ತಿರದವರ ಕಾಳಜಿ",
  trustedTagline: "ನಂಬಿಕೆಯ ಸಹಾಯ", communityFirst: "ಸಮುದಾಯ ಮೊದಲು",
  communityFirstSub: "ಕಾಳಜಿಯ ಜನರು ಹತ್ತಿರದಲ್ಲಿದ್ದಾರೆ", verifiedHelpers: "ಪರಿಶೀಲಿತ ಸಹಾಯಕರು",
  verifiedHelpersSub: "ನಂಬಿಕೆಯ ಸಹಾಯ ಸದಾ ನಿಮ್ಮ ಜೊತೆ", madeForEveryone: "ಎಲ್ಲರಿಗೂ ಸುಲಭ",
  madeForEveryoneSub: "ಸರಳ, ಕಾಳಜಿಯುತ ಮತ್ತು ಸುಲಭ", serviceEyebrow: "ದೈನಂದಿನ ಕೆಲಸಗಳಿಗೆ ಸ್ವಲ್ಪ ಸಹಾಯ",
  serviceHeadline: "ನಿಮ್ಮ ದಿನಕ್ಕೆ ಹೊಂದುವ ಸಹಾಯ.", serviceSub: "ಸಣ್ಣ ಕೆಲಸಗಳಿಂದ ಮುಖ್ಯ ಸಂದರ್ಭಗಳವರೆಗೆ, ನಿಮ್ಮ ಜನರನ್ನು ಹುಡುಕಲು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.",
  medicineService: "ಔಷಧಾಲಯದಿಂದ ಔಷಧ ತಂದುಕೊಡುತ್ತೇವೆ.", groceryService: "ದಿನಸಿ ಸಾಮಾನು ಮನೆಗೆ ತರುತ್ತೇವೆ.",
  hospitalService: "ಆಸ್ಪತ್ರೆಗೆ ಜೊತೆಯಾಗಿ ಬರುತ್ತೇವೆ.", rideService: "ಅಗತ್ಯವಿದ್ದಾಗ ಸುರಕ್ಷಿತ ವಾಹನ ಸಹಾಯ.",
  joinCommunity: "ನಿಮ್ಮ ಸಮುದಾಯ ಇಲ್ಲಿದೆ", joinHeadline: "ಸಹಾಯ ನಿಮ್ಮ ಹತ್ತಿರವೇ ಇದೆ.",
  joinDescription: "ಕೇರ್‌ಕನೆಕ್ಟ್ ಸೇರಿ. ದೈನಂದಿನ ಜೀವನವನ್ನು ಇನ್ನಷ್ಟು ಸುಲಭವಾಗಿಸಿ.", getStarted: "ಪ್ರಾರಂಭಿಸಿ",
  signInSecurity: "ನಿಮ್ಮ ಖಾತೆಯನ್ನು Supabase ಸುರಕ್ಷಿತವಾಗಿರಿಸುತ್ತದೆ.",
  enterName: "ಉದಾ: ಮಾಯಾ ರಾವ್", passwordHint: "ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು",
  help: "ಸಹಾಯ", locationUnshared: "ಸ್ಥಳ ನೀಡಿಲ್ಲ", assignedLocation: "ನೇಮಿಸಿದ ಸಹಾಯಕರಿಗೆ ಸ್ಥಳ ಹಂಚಲಾಗಿದೆ",
  requestsDesc: "ನಿಮ್ಮ ವಿನಂತಿಗಳ ಸ್ಥಿತಿ ಮತ್ತು ಸಹಾಯದ ಸಮಯ ಇಲ್ಲಿ ನೋಡಿ.",
  volunteerRequestsDesc: "ನಿಮ್ಮ ಸಮುದಾಯದ ವಿನಂತಿಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
  volunteerReviewDesc: "ವಿನಂತಿ ಸ್ವೀಕರಿಸುವ ಮೊದಲು ಸ್ವಯಂಸೇವಕರ ವಿವರ ಪರಿಶೀಲಿಸಿ.",
  volunteerSubmitDesc: "ನಿಮ್ಮ ಬಗ್ಗೆ ತಿಳಿಸಿ. ಸಮುದಾಯವು ನಿಮ್ಮನ್ನು ನಂಬಿಕೆಯ ಸಹಾಯಕರೆಂದು ತಿಳಿಯಲಿ.",
  medicineDesc: "ಔಷಧ ಮತ್ತು ಅದರ ನೆನಪುಗಳನ್ನು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ಇಡಿ.",
  feedbackDesc: "ಕೇರ್‌ಕನೆಕ್ಟ್ ಅನ್ನು ಇನ್ನಷ್ಟು ಸುಲಭಗೊಳಿಸಲು ನಿಮ್ಮ ಅಭಿಪ್ರಾಯ ಸಹಾಯ ಮಾಡುತ್ತದೆ.",
  adminEmergency: "ಸಮುದಾಯದ SOS ಎಚ್ಚರಿಕೆಗಳು", personalAlerts: "ಇತ್ತೀಚಿನ ಎಚ್ಚರಿಕೆಗಳು",
  localCommunity: "ನಿಮ್ಮ ಸಮುದಾಯ ಇಲ್ಲಿದೆ", approximateLocation: "ಸಹಾಯ ತಂಡಕ್ಕೆ ಅಂದಾಜು GPS ಸ್ಥಳ ಹಂಚಲಾಗಿದೆ",
  memberNeedsHelp: "ತುರ್ತು ಸಹಾಯ ಬೇಕಾಗಿದೆ", requestOwner: "ಸಮುದಾಯದ ಸದಸ್ಯ",
  reviewNeeded: "ಪರಿಶೀಲನೆ ಅಗತ್ಯ", connectedFamily: "ಸಂಪರ್ಕಿತ ಕುಟುಂಬ",
  addressManaged: "ಇಮೇಲ್ ಅನ್ನು ಲಾಗಿನ್ ಸೇವೆ ನಿರ್ವಹಿಸುತ್ತದೆ.",
  memberSearch: "ಹೆಸರು ಅಥವಾ ಇಮೇಲ್ ಹುಡುಕಿ", allRoles: "ಎಲ್ಲಾ ಪಾತ್ರಗಳು", userAccounts: "ಖಾತೆಗಳು",
  noAccountFound: "ಖಾತೆಗಳು ಸಿಗಲಿಲ್ಲ", changeSearch: "ಹುಡುಕಾಟ ಅಥವಾ ಪಾತ್ರವನ್ನು ಬದಲಾಯಿಸಿ.",
  noFeedbackYet: "ಇನ್ನೂ ಅಭಿಪ್ರಾಯಗಳಿಲ್ಲ", feedbackAppears: "ಬಳಕೆದಾರರ ಅಭಿಪ್ರಾಯಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
  feedbackReceived: "ಸ್ವೀಕರಿಸಿದ ಅಭಿಪ್ರಾಯಗಳು", total: "ಒಟ್ಟು", reportTitle: "ಅಭಿಪ್ರಾಯ ಮತ್ತು ವರದಿಗಳು",
  active: "ಸಕ್ರಿಯ", resolve: "ಪರಿಹರಿಸಿ", linkedFamilyLabel: "ಸಂಪರ್ಕಿತ ಕುಟುಂಬ",
  linkedFamilyInvite: "ಕುಟುಂಬದವರು ಸಂಪರ್ಕದಲ್ಲಿರಲು ಸುರಕ್ಷಿತ ಆಹ್ವಾನ ಕೋಡ್ ಹಂಚಿಕೊಳ್ಳಿ.",
  familyJoinHint: "ಖಾತೆಗಳನ್ನು ಜೋಡಿಸಲು ವಯೋವೃದ್ಧ ಕುಟುಂಬದವರು ನೀಡಿದ ಕೋಡ್ ನಮೂದಿಸಿ.",
  connectedTo: "ನಿಮ್ಮ ಕುಟುಂಬದವರ ಜೊತೆ ಸಂಪರ್ಕವಾಗಿದೆ.",
  reminderExample: "ಉದಾ: ವಿಟಮಿನ್ ಡಿ", dosageExample: "ಉದಾ: ಒಂದು ಮಾತ್ರೆ",
  browserReminderNotice: "ಪರದೆಯ ಮೇಲೆ ನೆನಪಿಸಲಾಗುತ್ತದೆ. ಬ್ರೌಸರ್ ಸೂಚನೆಗೆ ಅನುಮತಿ ನೀಡಿ ಮತ್ತು ಆ್ಯಪ್ ತೆರೆಯಿರಿ.",
  notificationDescription: "ಯಾರಿಗಾದರೂ ಸಹಾಯ ಬೇಕಾದಾಗ ಅಥವಾ ನಿಮ್ಮ ವಿನಂತಿ ಬದಲಾದಾಗ ತಿಳಿಯಿರಿ.",
  notificationsEmptyDescription: "ಹೊಸ ಮಾಹಿತಿ ಬಂದಾಗ ನಿಮಗೆ ತಿಳಿಸುತ್ತೇವೆ.",
  carePromptTitle: "ಪ್ರತಿ ಅಭಿಪ್ರಾಯವೂ ನಮಗೆ ಸಹಾಯ.",
  carePromptText: "ನಿಮ್ಮ ಮಾತುಗಳನ್ನು ಕಾಳಜಿಯಿಂದ ಓದುತ್ತೇವೆ. ಸಂಪರ್ಕಿತ ಸಮುದಾಯ ನಿರ್ಮಿಸಲು ಧನ್ಯವಾದ.",
  profileDescription: "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಿ. ಕೇರ್‌ಕನೆಕ್ಟ್ ಅನ್ನು ನಿಮ್ಮ ರೀತಿಯಲ್ಲಿ ಬಳಸಿ.",
  communityAboutTitle: "ಮನೆಯ ಹತ್ತಿರದ ಕಾಳಜಿಯ ಸಮುದಾಯ",
  communityAboutText: "ವಯೋವೃದ್ಧರು, ಕುಟುಂಬ ಮತ್ತು ಸ್ಥಳೀಯ ಸ್ವಯಂಸೇವಕರನ್ನು ಕೇರ್‌ಕನೆಕ್ಟ್ ದೈನಂದಿನ ಸಹಾಯಕ್ಕಾಗಿ ಒಟ್ಟುಗೂಡಿಸುತ್ತದೆ.",
  inviteCode: "ಆಹ್ವಾನ ಕೋಡ್", familySectionEyebrow: "ಕುಟುಂಬದ ಕಾಳಜಿ", rolesAll: "ಎಲ್ಲಾ ಪಾತ್ರಗಳು",
  areaSearch: "ಹತ್ತಿರದ ಪ್ರದೇಶ ಬರೆಯಿರಿ", searchArea: "ನಕ್ಷೆಯಲ್ಲಿ ಈ ಪ್ರದೇಶ ಹುಡುಕಿ",
  areaSearchPrivacy: "ಮನೆಯ ವಿಳಾಸದ ಬದಲು ಹತ್ತಿರದ ಪ್ರದೇಶ ಬರೆಯಿರಿ. ಹುಡುಕಾಟ OpenStreetMap ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.",
  areaNotFound: "ಈ ಪ್ರದೇಶ ಸಿಗಲಿಲ್ಲ. ಹತ್ತಿರದ ಊರು ಅಥವಾ ಪ್ರದೇಶ ಬರೆಯಿರಿ.",
  areaLookupFailed: "ಈಗ ಪ್ರದೇಶ ಹುಡುಕಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  familyLinkNeeded: "ವಿನಂತಿ ಅಥವಾ SOS ಕಳುಹಿಸಲು ಮೊದಲು ವಿವರಗಳಲ್ಲಿ ಕುಟುಂಬದವರನ್ನು ಜೋಡಿಸಿ.",
  completedRequest: "ಪೂರ್ಣಗೊಂಡ ವಿನಂತಿ (ಐಚ್ಛಿಕ)", noRequestSelected: "ಸಾಮಾನ್ಯ ಕೇರ್‌ಕನೆಕ್ಟ್ ಅಭಿಪ್ರಾಯ",
  volunteerRatings: "ಅಭಿಪ್ರಾಯ ಮತ್ತು ರೇಟಿಂಗ್", noRatings: "ಇನ್ನೂ ರೇಟಿಂಗ್‌ಗಳಿಲ್ಲ",
  ratingCount: "ರೇಟಿಂಗ್", averageRating: "ಸರಾಸರಿ ರೇಟಿಂಗ್",
};

function readDemo() {
  try { return { ...initialState, ...JSON.parse(localStorage.getItem(STORAGE) || "{}") }; }
  catch { return initialState; }
}
function writeDemo(data) {
  if (!supabase) localStorage.setItem(STORAGE, JSON.stringify(data));
}
function iconFor(label, size = 20) {
  const props = { size, strokeWidth: 1.8 };
  const icons = {
    Medicines: <Activity {...props} />, Groceries: <Heart {...props} />, "Hospital visit": <Stethoscope {...props} />,
    Transportation: <Navigation {...props} />, Other: <Sparkles {...props} />,
  };
  return icons[label] || <Heart {...props} />;
}
function categoryText(category, t) {
  const keys = { Medicines: "typeMedicines", Groceries: "typeGroceries", "Hospital visit": "typeHospital", Transportation: "typeTransport", Other: "other" };
  return t(keys[category] || category);
}
function priorityText(priority, t) {
  const keys = { Critical: "critical", High: "high", Medium: "medium", Normal: "normal" };
  return t(keys[priority] || priority);
}
function roleText(role, t) {
  const keys = { elderly: "elder", family: "familyRole", volunteer: "volunteer", admin: "admin" };
  return t(keys[role] || role);
}
function priorityFor(type, description = "") {
  if (type === "Emergency SOS") return "Critical";
  if (type === "Hospital visit" && /(^|[^a-z0-9])(urgent|emergency|asap)([^a-z0-9]|$)/i.test(description)) return "High";
  if (type === "Medicines") return "Medium";
  return "Normal";
}
async function geocodeArea(area) {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(area)}`;
  const response = await fetch(url, { headers: { "Accept-Language": "en,kn" } });
  if (!response.ok) throw new Error("Area lookup failed.");
  const results = await response.json();
  if (!results.length) return null;
  const position = { lat: Number(results[0].lat), lng: Number(results[0].lon) };
  return Number.isFinite(position.lat) && Number.isFinite(position.lng) ? position : null;
}
function getDistance(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return null;
  const radians = (value) => (value * Math.PI) / 180;
  const dLat = radians(b.lat - a.lat);
  const dLon = radians(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}
function isAdmin(user) { return user?.role === "admin"; }

function App() {
  const [data, setData] = useState(readDemo);
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("home");
  const [authPage, setAuthPage] = useState("");
  const [language, setLanguage] = useState(localStorage.getItem("careconnect-language") || "en");
  const [contrast, setContrast] = useState(localStorage.getItem("careconnect-contrast") === "true");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loc, setLoc] = useState(null);
  const t = (key) => (language === "kn" ? kannada[key] : english[key]) || english[key] || key;
  const pushToast = (message, kind = "success") => {
    setToast({ message, kind });
    window.setTimeout(() => setToast(null), 3600);
  };

  useEffect(() => {
    localStorage.setItem("careconnect-language", language);
    document.documentElement.lang = language === "kn" ? "kn" : "en";
  }, [language]);
  useEffect(() => {
    localStorage.setItem("careconnect-contrast", String(contrast));
    document.body.classList.toggle("high-contrast", contrast);
  }, [contrast]);

  const applyRemoteSession = async (session) => {
    if (!session) { setUser(null); return; }
    const { data: profile, error } = await supabase.from("users").select("*").eq("id", session.user.id).single();
    if (error) throw error;
    const enrichedProfile = { ...profile, email: session.user.email, id: session.user.id };
    setUser(enrichedProfile);
    if (profile.latitude != null && profile.longitude != null) setLoc({ lat: profile.latitude, lng: profile.longitude });
    await loadRemoteData(enrichedProfile);
    setPage("dashboard");
  };
  const loadRemoteData = async (profile) => {
    const [requests, reminders, alerts, notifications, linksResult, feedback, volunteerProfiles] = await Promise.all([
      supabase.from("assistance_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("medicine_reminders").select("*"),
      supabase.from("sos_alerts").select("*").order("created_at", { ascending: false }),
      supabase.from("notifications").select("*").order("created_at", { ascending: false }),
      supabase.from("family_members").select("*"),
      supabase.from("feedback").select("*").order("created_at", { ascending: false }),
      supabase.from("volunteers").select("*"),
    ]);
    for (const result of [requests, reminders, alerts, notifications, linksResult, feedback, volunteerProfiles]) {
      if (result.error) throw result.error;
    }
    const links = linksResult.data || [];
    const relatedIds = links.reduce((ids, link) => {
      if (link.elderly_id === profile.id && link.family_id) ids.push(link.family_id);
      if (link.family_id === profile.id && link.elderly_id) ids.push(link.elderly_id);
      return ids;
    }, [profile.id]);
    for (const request of requests.data || []) {
      if (profile.role === "volunteer" && request.requester_id) relatedIds.push(request.requester_id);
      if (request.volunteer_id) relatedIds.push(request.volunteer_id);
    }
    const users = await (profile.role === "admin"
      ? supabase.from("users").select("*")
      : profile.role === "volunteer"
        ? supabase.rpc("requester_directory")
        : supabase.from("users").select("id,name,email,role,verified,availability,created_at").in("id", [...new Set(relatedIds)]));
    if (users.error) throw users.error;
    const [nearbyVolunteers, assignedVolunteers] = profile.role === "elderly" || profile.role === "family"
      ? await Promise.all([
        supabase.rpc("nearby_volunteer_directory"),
        supabase.rpc("assigned_volunteer_directory"),
      ])
      : [{ data: [], error: null }, { data: [], error: null }];
    if (nearbyVolunteers.error) throw nearbyVolunteers.error;
    if (assignedVolunteers.error) throw assignedVolunteers.error;
    const relation = links.find((link) => link.family_id === profile.id || link.elderly_id === profile.id);
    const linkedId = relation ? (relation.family_id === profile.id ? relation.elderly_id : relation.family_id) : null;
    setUser((current) => current && current.id === profile.id ? { ...current, linked_id: linkedId } : current);
    const peopleById = new Map();
    for (const person of [...(users.data || []), ...(nearbyVolunteers.data || []), ...(assignedVolunteers.data || [])]) {
      peopleById.set(person.id, { ...(peopleById.get(person.id) || {}), ...person });
    }
    const people = [...peopleById.values()].map((person) => {
      const volunteer = (volunteerProfiles.data || []).find((item) => item.user_id === person.id);
      return volunteer ? { ...person, volunteer_details: volunteer.details, verification_status: volunteer.verification_status } : person;
    });
    setData((current) => ({
      ...current,
      requests: requests.data || [], reminders: reminders.data || [], alerts: alerts.data || [],
      notifications: notifications.data || [], users: people, links, feedback: feedback.data || [],
    }));
  };
  useEffect(() => {
    if (!supabase) {
      const savedSession = localStorage.getItem(SESSION);
      if (savedSession) {
        try { setUser(JSON.parse(savedSession)); setPage("dashboard"); } catch { localStorage.removeItem(SESSION); }
      }
      return undefined;
    }
    let active = true;
    supabase.auth.getSession().then(({ data: sessionData }) => {
      if (active && sessionData.session) applyRemoteSession(sessionData.session).catch((error) => pushToast(error.message, "error"));
    });
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) setUser(null);
      else if (active) applyRemoteSession(session).catch((error) => pushToast(error.message, "error"));
    });
    return () => { active = false; subscription.subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    if (!supabase || !user?.id) return undefined;
    const channel = supabase.channel(`careconnect-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "assistance_requests" }, () => loadRemoteData(user).catch((error) => pushToast(error.message, "error")))
      .on("postgres_changes", { event: "*", schema: "public", table: "sos_alerts" }, () => loadRemoteData(user).catch((error) => pushToast(error.message, "error")))
      .on("postgres_changes", { event: "*", schema: "public", table: "medicine_reminders" }, () => loadRemoteData(user).catch((error) => pushToast(error.message, "error")))
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, () => loadRemoteData(user).catch((error) => pushToast(error.message, "error")))
      .on("postgres_changes", { event: "*", schema: "public", table: "family_members" }, () => loadRemoteData(user).catch((error) => pushToast(error.message, "error")))
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => loadRemoteData(user).catch((error) => pushToast(error.message, "error")))
      .on("postgres_changes", { event: "*", schema: "public", table: "volunteers" }, () => loadRemoteData(user).catch((error) => pushToast(error.message, "error")))
      .on("postgres_changes", { event: "*", schema: "public", table: "feedback" }, () => loadRemoteData(user).catch((error) => pushToast(error.message, "error")))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user?.id]);
  useEffect(() => {
    if (!user) return undefined;
    const mine = data.reminders.filter((reminder) => reminder.user_id === user.id || (user.role === "family" && reminder.user_id === user.linked_id));
    const check = () => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const due = mine.filter((reminder) => {
        const time = String(reminder.reminder_time || reminder.time || "").slice(0, 5);
        const weeklyDayMatches = (reminder.frequency || "Daily") !== "Weekly"
          || (reminder.created_at && new Date(reminder.created_at).getDay() === now.getDay());
        return time === currentTime && weeklyDayMatches;
      });
      if (!due.length) return;
      const notificationKey = `careconnect-reminded-${user.id}-${now.toDateString()}-${currentTime}`;
      if (sessionStorage.getItem(notificationKey)) return;
      const message = due.map((reminder) => reminder.medicine_name || reminder.name).join(", ");
      pushToast(`${t("reminderDue")}: ${message}`);
      if (typeof Notification !== "undefined" && Notification.permission === "granted") new Notification(t("reminderDue"), { body: message });
      sessionStorage.setItem(notificationKey, "true");
    };
    const timer = window.setInterval(check, 15000);
    check();
    return () => window.clearInterval(timer);
  }, [user?.id, user?.linked_id, data.reminders, language]);

  const updateData = (updater) => setData((current) => {
    const next = typeof updater === "function" ? updater(current) : updater;
    writeDemo(next);
    return next;
  });
  const navigate = (next) => {
    setPage(next);
    setAuthPage("");
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (next === "home") window.history.replaceState({}, "", "/");
    else window.history.replaceState({}, "", `/#${next}`);
  };
  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    localStorage.removeItem(SESSION);
    setUser(null);
    setPage("home");
    setAuthPage("");
  };
  const getLocation = () => new Promise((resolve) => {
    if (!navigator.geolocation) { resolve(null); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const position = { lat: coords.latitude, lng: coords.longitude };
        setLoc(position);
        if (supabase && user) supabase.from("users").update({ latitude: position.lat, longitude: position.lng }).eq("id", user.id)
          .then(async ({ error }) => {
            if (error) { pushToast(error.message, "error"); return; }
            try { await loadRemoteData(user); }
            catch (refreshError) { pushToast(refreshError.message || t("error"), "error"); }
          });
        resolve(position);
      },
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 },
    );
  });

  const createRequest = async (request) => {
    if (user.role === "family" && !user.linked_id) {
      pushToast(t("familyLinkNeeded"), "error");
      navigate("profile");
      return;
    }
    setLoading(true);
    try {
      if (supabase) {
        const { data: row, error } = await supabase.from("assistance_requests").insert({
          requester_id: user.role === "family" ? user.linked_id || user.id : user.id, request_type: request.type, description: request.description,
          address: request.address || null, latitude: request.location?.lat ?? null, longitude: request.location?.lng ?? null,
          priority: priorityFor(request.type, request.description), status: "Pending",
        }).select().single();
        if (error) throw error;
        updateData((old) => ({ ...old, requests: [row, ...old.requests] }));
      } else {
        const row = { ...request, id: crypto.randomUUID(), requester_id: user.role === "family" ? user.linked_id || user.id : user.id, requester_name: user.name, status: "Pending",
          priority: priorityFor(request.type, request.description), created_at: new Date().toISOString() };
        updateData((old) => ({ ...old, requests: [row, ...old.requests] }));
      }
      pushToast(t("requestSubmitted"));
      navigate("requests");
    } catch (error) { pushToast(error.message || t("error"), "error"); }
    finally { setLoading(false); }
  };
  const updateRequest = async (request, changes) => {
    try {
      let updated = { ...request, ...changes };
      if (supabase) {
        const { data: row, error } = await supabase.from("assistance_requests").update({
          ...(changes.status ? { status: changes.status } : {}),
          ...(changes.volunteer_id ? { volunteer_id: changes.volunteer_id } : {}),
          ...(changes.rejected_by ? { rejected_volunteer_ids: changes.rejected_by } : {}),
        }).eq("id", request.id).select().single();
        if (error) throw error;
        updated = row;
      }
      updateData((old) => ({ ...old, requests: old.requests.map((r) => r.id === request.id ? updated : r) }));
      pushToast(language === "kn" ? "ವಿನಂತಿ ನವೀಕರಿಸಲಾಗಿದೆ." : "Request updated.");
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  const sendSos = async (location, note = "") => {
    if (user.role === "family" && !user.linked_id) {
      pushToast(t("familyLinkNeeded"), "error");
      navigate("profile");
      return;
    }
    setLoading(true);
    try {
      if (supabase) {
        const { data: row, error } = await supabase.from("sos_alerts").insert({
          elderly_id: user.role === "family" ? user.linked_id || user.id : user.id, message: note || "Emergency assistance requested", latitude: location?.lat ?? null,
          longitude: location?.lng ?? null, status: "Active", priority: "Critical",
        }).select().single();
        if (error) throw error;
        updateData((old) => ({ ...old, alerts: [row, ...old.alerts] }));
      } else {
        const elderlyId = user.role === "family" ? user.linked_id || user.id : user.id;
        const alert = { id: crypto.randomUUID(), elderly_id: elderlyId, elderly_name: data.users.find((person) => person.id === elderlyId)?.name || user.name,
          message: note || "Emergency assistance requested", location, status: "Active", priority: "Critical", created_at: new Date().toISOString() };
        const notifications = data.users.filter((person) => person.role === "family" && person.linked_id === (user.role === "family" ? user.linked_id : user.id))
          .map((person) => ({ id: crypto.randomUUID(), user_id: person.id, type: "sos", message: `${user.name} needs urgent help.`, read: false, created_at: new Date().toISOString() }));
        updateData((old) => ({ ...old, alerts: [alert, ...old.alerts], notifications: [...notifications, ...old.notifications] }));
      }
      pushToast(t("sosSent"));
      navigate("emergency");
    } catch (error) { pushToast(error.message || t("error"), "error"); }
    finally { setLoading(false); }
  };
  const updateAlert = async (alert, status) => {
    try {
      if (supabase) {
        let query = supabase.from("sos_alerts").update({
          status,
          ...(status === "Accepted" ? { accepted_by: user.id } : {}),
          ...(status === "Resolved" ? { resolved_at: new Date().toISOString() } : {}),
        }).eq("id", alert.id);
        if (status === "Accepted") query = query.eq("status", "Active").is("accepted_by", null);
        const { data: updated, error } = await query.select().maybeSingle();
        if (error) throw error;
        if (!updated) throw new Error("This alert has already been accepted or resolved.");
      }
      updateData((old) => ({ ...old, alerts: old.alerts.map((item) => item.id === alert.id ? { ...item, status, ...(status === "Accepted" ? { accepted_by: user.id } : {}) } : item) }));
      pushToast(status === "Resolved"
        ? (language === "kn" ? "SOS ಎಚ್ಚರಿಕೆ ಪರಿಹರಿಸಲಾಗಿದೆ." : "SOS alert resolved.")
        : (language === "kn" ? "ನೀವು ಈ SOS ಸಹಾಯವನ್ನು ಒಪ್ಪಿಕೊಂಡಿದ್ದೀರಿ." : "You accepted this SOS alert."));
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  const saveReminder = async (reminder, existing) => {
    if (user.role === "family" && !user.linked_id) {
      pushToast(t("familyLinkNeeded"), "error");
      navigate("profile");
      return;
    }
    setLoading(true);
    try {
      if (supabase) {
        const query = existing
          ? supabase.from("medicine_reminders").update({ medicine_name: reminder.name, dosage: reminder.dosage, reminder_time: reminder.time, frequency: reminder.frequency }).eq("id", existing.id)
          : supabase.from("medicine_reminders").insert({ user_id: user.role === "family" ? user.linked_id || user.id : user.id, medicine_name: reminder.name, dosage: reminder.dosage, reminder_time: reminder.time, frequency: reminder.frequency });
        const { data: rows, error } = await query.select();
        if (error) throw error;
        const row = rows[0];
        updateData((old) => ({ ...old, reminders: existing ? old.reminders.map((item) => item.id === existing.id ? row : item) : [...old.reminders, row] }));
      } else {
        const row = { ...reminder, id: existing?.id || crypto.randomUUID(), user_id: user.role === "family" ? user.linked_id || user.id : user.id, created_at: existing?.created_at || new Date().toISOString() };
        updateData((old) => ({ ...old, reminders: existing ? old.reminders.map((item) => item.id === existing.id ? row : item) : [...old.reminders, row] }));
      }
      pushToast(language === "kn" ? "ಔಷಧ ನೆನಪು ಉಳಿಸಲಾಗಿದೆ." : "Medicine reminder saved.");
    } catch (error) { pushToast(error.message || t("error"), "error"); }
    finally { setLoading(false); }
  };
  const deleteReminder = async (reminder) => {
    if (!window.confirm(t("deleteConfirm"))) return;
    try {
      if (supabase) {
        const { error } = await supabase.from("medicine_reminders").delete().eq("id", reminder.id);
        if (error) throw error;
      }
      updateData((old) => ({ ...old, reminders: old.reminders.filter((item) => item.id !== reminder.id) }));
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  const visibleRequests = useMemo(() => {
    if (!user) return [];
    if (user.role === "admin") return data.requests;
    if (user.role === "volunteer") return user.verified && user.availability
      ? data.requests.filter((r) => (r.status === "Pending" && !(r.rejected_volunteer_ids || r.rejected_by || []).includes(user.id)) || r.volunteer_id === user.id)
      : data.requests.filter((r) => r.volunteer_id === user.id);
    if (user.role === "family") return data.requests.filter((r) => r.requester_id === user.linked_id || r.requester_id === user.id);
    return data.requests.filter((r) => r.requester_id === user.id);
  }, [data.requests, user]);
  const navItems = user ? [
    ["dashboard", t("dashboard"), Home],
    ...(user.role === "elderly" ? [["assistance", t("assistance"), Plus], ["requests", t("requests"), ClipboardIcon], ["medicines", t("medicines"), CalendarDays], ["emergency", t("emergency"), Siren], ["map", t("map"), MapPin], ["feedback", t("feedback"), MessageCircle]] : []),
    ...(user.role === "family" ? [["requests", t("requests"), ClipboardIcon], ["medicines", t("medicines"), CalendarDays], ["notifications", t("notifications"), Bell], ["map", t("map"), MapPin], ["feedback", t("feedback"), MessageCircle]] : []),
    ...(user.role === "volunteer" ? [["requests", t("requests"), ClipboardIcon], ["map", t("map"), MapPin], ["volunteerCheck", t("volunteerCheck"), ShieldCheck], ["feedback", t("feedback"), MessageCircle]] : []),
    ...(user.role === "admin" ? [["requests", t("requests"), ClipboardIcon], ["emergency", t("emergency"), Siren], ["notifications", t("notifications"), Bell], ["users", "Manage users", Users], ["volunteerCheck", t("review"), ShieldCheck], ["map", t("map"), MapPin], ["feedback", "Feedback & reports", MessageCircle]] : []),
    ["profile", t("profile"), UserRound],
  ] : [];
  return (
    <div className={`app-shell ${contrast ? "contrast" : ""}`}>
      {user ? (
        <div className="app-layout">
          {menuOpen && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
          <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
            <div className="sidebar-heading"><Brand onClick={() => navigate("dashboard")} /><button className="sidebar-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X size={19} /></button></div>
            <div className="side-label">{language === "kn" ? "ನಿಮ್ಮ ಮೆನು" : "YOUR MENU"}</div>
            <nav aria-label="Main navigation">
              {navItems.map(([id, label, Icon]) => (
                <button className={`nav-item ${page === id ? "active" : ""}`} key={id} onClick={() => navigate(id)}>
                  <Icon size={19} /><span>{label}</span>
                  {id === "notifications" && data.notifications.some((n) => (n.user_id === user.id || !n.user_id) && !n.read) && <i className="nav-dot" />}
                </button>
              ))}
            </nav>
            <div className="sidebar-bottom">
              <button className="nav-item" onClick={() => navigate("dashboard")}><Home size={19} /><span>{t("home")}</span></button>
              <button className="nav-item" onClick={signOut}><LogOut size={19} /><span>{t("signOut")}</span></button>
              <div className="sidebar-note"><Heart size={16} /><span>{t("welcome")}</span></div>
            </div>
          </aside>
          <main className="main-area">
            <header className="topbar">
              <button className="icon-btn mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}><Menu size={21} /></button>
              <div className="breadcrumb"><button className="breadcrumb-home" onClick={() => navigate("dashboard")}><Home size={14} />{t("home")}</button><span className="crumb-slash">/</span><strong>{navItems.find(([id]) => id === page)?.[1] || t("dashboard")}</strong>
                {page !== "dashboard" && <button className="breadcrumb-back" onClick={() => navigate("dashboard")}><ArrowLeft size={13} /><span>{language === "kn" ? "ಹಿಂದೆ" : "Back"}</span></button>}</div>
              <div className="top-actions">
                <LanguageControl language={language} setLanguage={setLanguage} t={t} />
                <button className="icon-btn contrast-toggle" title={t("highContrast")} onClick={() => setContrast(!contrast)}><Activity size={18} /></button>
                <button className="top-profile" onClick={() => navigate("profile")} aria-label="Open profile">
                  <div className="avatar">{(user.name || "C")[0].toUpperCase()}</div><span className="profile-name">{user.name}</span><ChevronDown size={16} />
                </button>
              </div>
            </header>
            <div className="page-content">
              {page === "dashboard" && <Dashboard user={user} data={data} requests={visibleRequests} t={t} navigate={navigate} getLocation={getLocation} sendSos={sendSos} loading={loading} pushToast={pushToast} language={language} />}
              {page === "assistance" && <RequestPage t={t} onSubmit={createRequest} getLocation={getLocation} loading={loading} />}
              {page === "requests" && <RequestsPage user={user} data={data} requests={visibleRequests} t={t} updateRequest={updateRequest} navigate={navigate} />}
              {page === "medicines" && <MedicinePage user={user} data={data} t={t} saveReminder={saveReminder} deleteReminder={deleteReminder} loading={loading} pushToast={pushToast} />}
              {page === "emergency" && <EmergencyPage user={user} data={data} t={t} sendSos={sendSos} getLocation={getLocation} loading={loading} updateAlert={updateAlert} />}
              {page === "notifications" && <NotificationsPage user={user} data={data} t={t} updateData={updateData} />}
              {page === "map" && <MapPage user={user} requests={visibleRequests} volunteers={data.users.filter((person) => person.role === "volunteer" && person.verified)} loc={loc} setLoc={setLoc} updateData={updateData} t={t} getLocation={getLocation} />}
              {page === "volunteerCheck" && <VolunteerPage user={user} data={data} t={t} updateData={updateData} updateUser={setUser} pushToast={pushToast} />}
              {page === "users" && <AdminUsersPage user={user} data={data} updateData={updateData} t={t} pushToast={pushToast} />}
              {page === "profile" && <ProfilePage user={user} data={data} t={t} updateData={updateData} updateUser={setUser} pushToast={pushToast} />}
              {page === "feedback" && <FeedbackPage user={user} data={data} t={t} updateData={updateData} pushToast={pushToast} />}
              {!navItems.some(([id]) => id === page) && page !== "home" && <Dashboard user={user} data={data} requests={visibleRequests} t={t} navigate={navigate} getLocation={getLocation} sendSos={sendSos} loading={loading} pushToast={pushToast} language={language} />}
            </div>
            <Footer t={t} />
          </main>
        </div>
      ) : (
        <PublicApp page={page} setPage={setPage} authPage={authPage} setAuthPage={setAuthPage} navigate={navigate} t={t} language={language} setLanguage={setLanguage}
          contrast={contrast} setContrast={setContrast} loading={loading} setLoading={setLoading} pushToast={pushToast} setUser={setUser}
          setData={setData} updateData={updateData} supabase={supabase} />
      )}
      {toast && <div className={`toast ${toast.kind}`} role="status"><CheckCircle2 size={19} />{toast.message}<button aria-label="Dismiss" onClick={() => setToast(null)}><X size={15} /></button></div>}
    </div>
  );
}

function ClipboardIcon(props) { return <Activity {...props} />; }

function Brand({ onClick }) {
  return <button className="brand" onClick={onClick}><div className="brand-mark"><Heart size={20} fill="currentColor" /></div><span>care<span>connect</span></span></button>;
}
function LanguageControl({ language, setLanguage, t }) {
  return <button className="language-control" onClick={() => setLanguage(language === "en" ? "kn" : "en")} aria-label={t("language")}>
    <Languages size={17} /><span>{language === "en" ? "EN" : "ಕನ್ನಡ"}</span>
  </button>;
}
function Footer({ t }) {
  return <footer className="app-footer"><span>© 2025 CareConnect</span><span><Shield size={13} /> Your care, your community</span></footer>;
}
function PublicApp({ page, setPage, authPage, setAuthPage, navigate, t, language, setLanguage, contrast, setContrast, loading, setLoading, pushToast, setUser, setData, updateData, supabase }) {
  const [showAbout, setShowAbout] = useState(false);
  return (
    <div className={`public-shell ${contrast ? "contrast" : ""}`}>
      <header className="public-nav">
        <Brand onClick={() => { navigate("home"); setAuthPage(""); }} />
        <nav><button onClick={() => setShowAbout(!showAbout)}>{t("about")}</button><button onClick={() => setContrast(!contrast)}><Activity size={16} /> {t("highContrast")}</button>
          <LanguageControl language={language} setLanguage={setLanguage} t={t} />
          <button className="button button-outline small" onClick={() => setAuthPage("login")}>{t("signIn")}</button>
          <button className="button button-primary small" onClick={() => setAuthPage("register")}>{t("signUp")} <ArrowRight size={15} /></button>
        </nav>
      </header>
      {authPage ? <AuthPage type={authPage} setAuthPage={setAuthPage} setPage={setPage} t={t} loading={loading} setLoading={setLoading}
        pushToast={pushToast} setUser={setUser} setData={setData} updateData={updateData} supabase={supabase} /> :
        <LandingPage t={t} language={language} setAuthPage={setAuthPage} about={showAbout} navigate={navigate} />}
      <Footer t={t} />
    </div>
  );
}
function LandingPage({ t, language, setAuthPage, about, navigate }) {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> {t("heroEyebrow")}</div>
          <h1>{t("overview")}<br /><span>{t("heroLine")}</span></h1>
          <p>{t("subtitle")} {t("landingDescription")}</p>
          <div className="hero-actions"><button className="button button-primary button-large" onClick={() => setAuthPage("register")}>{t("newRequest")} <ArrowRight size={18} /></button>
            <button className="button button-quiet button-large" onClick={() => setAuthPage("login")}><span className="play-icon"><ArrowRight size={14} /></span> {t("existingAccount")}</button></div>
          <div className="trusted-line"><div className="avatar-stack"><span>R</span><span>M</span><span>S</span><span><Heart size={14} /></span></div><div><strong>{t("trustedPeople")}</strong><small>{t("trustedTagline")}</small></div></div>
        </div>
        <div className="hero-visual">
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
          <div className="hero-art"><div className="art-sun" /><div className="art-window"><div /><div /></div>
            <div className="art-person"><div className="person-head" /><div className="person-body" /><div className="person-arm" /></div>
            <div className="art-helper"><div className="helper-head" /><div className="helper-body" /><div className="helper-arm" /></div>
            <div className="art-plant"><i /><i /><i /><b /></div><div className="art-floor" />
            <div className="floating-note note-top"><div className="note-icon"><Check size={17} /></div><span><b>A neighbour is on the way</b><small>Help is close by</small></span></div>
            <div className="floating-note note-bottom"><span className="note-heart"><Heart size={17} fill="currentColor" /></span><span><b>You’re never alone</b><small>Your family is connected</small></span></div>
          </div>
        </div>
        <div className="hero-bottom">
          <div><span className="hero-stat-icon"><Users size={19} /></span><span><strong>{t("communityFirst")}</strong><small>{t("communityFirstSub")}</small></span></div>
          <div><span className="hero-stat-icon"><ShieldCheck size={19} /></span><span><strong>{t("verifiedHelpers")}</strong><small>{t("verifiedHelpersSub")}</small></span></div>
          <div><span className="hero-stat-icon"><Heart size={19} /></span><span><strong>{t("madeForEveryone")}</strong><small>{t("madeForEveryoneSub")}</small></span></div>
        </div>
      </section>
      <section className="landing-services"><div className="section-kicker">{t("serviceEyebrow")}</div><h2>{t("serviceHeadline")}</h2><p>{t("serviceSub")}</p>
        <div className="service-grid">{[["Medicines", t("medicineService")], ["Groceries", t("groceryService")], ["Hospital visit", t("hospitalService")], ["Transportation", t("rideService")]].map(([title, detail]) =>
        <button className="service-card" key={title} onClick={() => { localStorage.setItem("careconnect-request-type", title); setAuthPage("register"); }}><span className={`service-icon icon-${title.toLowerCase().split(" ")[0]}`}>{iconFor(title)}</span><strong>{categoryText(title, t)}</strong><small>{detail}</small><ArrowRight className="service-arrow" size={17} /></button>)}
        </div>
      </section>
      {about && <section className="about-strip"><span className="about-icon"><Heart size={24} /></span><div><h2>{t("communityAboutTitle")}</h2><p>{t("communityAboutText")}</p></div><button className="button button-outline" onClick={() => setAuthPage("register")}>{t("signUp")} <ArrowRight size={16} /></button></section>}
      <section className="landing-cta"><div><div className="eyebrow">{t("joinCommunity")}</div><h2>{t("joinHeadline")}</h2><p>{t("joinDescription")}</p></div><button className="button button-primary button-large" onClick={() => setAuthPage("register")}>{t("getStarted")} <ArrowRight size={17} /></button></section>
    </>
  );
}
function AuthPage({ type, setAuthPage, setPage, t, loading, setLoading, pushToast, setUser, setData, updateData, supabase }) {
  const [role, setRole] = useState("elderly");
  const [errorText, setErrorText] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const roles = [["elderly", t("elder")], ["family", t("familyRole")], ["volunteer", t("volunteer")], ["admin", t("admin")]];
  const selectableRoles = supabase ? roles.filter(([value]) => value !== "admin") : roles;
  const finishLogin = async (profile) => {
    setUser(profile);
    setPage("dashboard");
    if (!supabase) localStorage.setItem(SESSION, JSON.stringify(profile));
    window.history.replaceState({}, "", "/#dashboard");
  };
  const submit = async (event) => {
    event.preventDefault(); setErrorText("");
    if (!form.email.trim() || !form.password || (type === "register" && !form.name.trim())) {
      setErrorText(languageError(t)); return;
    }
    setLoading(true);
    try {
      if (supabase) {
        if (type === "register") {
          if (form.password.length < 8) throw new Error("Please use a password with at least 8 characters.");
          const { data: result, error } = await supabase.auth.signUp({ email: form.email.trim(), password: form.password, options: { data: { name: form.name.trim(), role } } });
          if (error) throw error;
          if (!result.session) {
            pushToast("Check your email to confirm your account before signing in.");
            setAuthPage("login"); return;
          }
          const { data: profile, error: profileError } = await supabase.from("users").select("*").eq("id", result.user.id).single();
          if (profileError) throw profileError;
          await finishLogin({ ...profile, email: result.user.email });
        } else {
          const { data: result, error } = await supabase.auth.signInWithPassword({ email: form.email.trim(), password: form.password });
          if (error) throw error;
          const { data: profile, error: profileError } = await supabase.from("users").select("*").eq("id", result.user.id).single();
          if (profileError) throw profileError;
          await finishLogin({ ...profile, email: result.user.email });
        }
      } else if (type === "register") {
        const profile = { id: crypto.randomUUID(), name: form.name.trim(), email: form.email.trim().toLowerCase(), role, verified: role !== "volunteer", availability: false };
        updateData((old) => ({ ...old, users: [...old.users, profile] }));
        await finishLogin(profile);
      } else {
        const account = readDemo().users.find((item) => item.email === form.email.trim().toLowerCase());
        if (account) await finishLogin(account);
        else throw new Error("No local demo profile found for this email. Create an account or try the local demo.");
      }
    } catch (error) { setErrorText(error.message || t("error")); }
    finally { setLoading(false); }
  };
  const enterDemo = () => {
    const profile = { id: crypto.randomUUID(), name: "Demo visitor", email: "visitor@careconnect.demo", role, verified: role === "admin" || role === "elderly" || role === "family", availability: role === "volunteer" };
    if (!supabase) updateData((old) => ({ ...old, users: [...old.users, profile] }));
    finishLogin(profile);
  };
  return (
    <main className="auth-page">
      <button className="back-link" onClick={() => setAuthPage("")}><ArrowLeft size={16} /> Back to home</button>
      <section className="auth-card">
        <div className="auth-mark"><Heart size={21} fill="currentColor" /></div>
        <div className="eyebrow">CARE THAT CONNECTS</div>
        <h1>{type === "register" ? t("registerTitle") : t("loginTitle")}</h1>
        <p>{type === "register" ? t("signUpHint") : t("signInHint")}</p>
        {!supabase && <div className="demo-banner"><Sparkles size={16} /><span><b>{t("demoBanner")}</b> — {t("demoDescription")}</span></div>}
        <form onSubmit={submit} className="auth-form">
          {type === "register" && <label>{t("name")}<input autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder={t("enterName")} required /></label>}
          <label>{t("email")}<input type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" required /></label>
          <label>{t("password")}<input type="password" autoComplete={type === "register" ? "new-password" : "current-password"} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={t("passwordHint")} required minLength={supabase && type === "register" ? 8 : undefined} /></label>
          {type === "register" &&           <label>{t("role")}<select value={role} onChange={(event) => setRole(event.target.value)}>{selectableRoles.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>}
          {errorText && <p className="form-error" role="alert">{errorText}</p>}
          <button className="button button-primary button-full button-large" disabled={loading}>{loading ? t("loading") : type === "register" ? t("createAccount") : t("login")} <ArrowRight size={17} /></button>
        </form>
        {!supabase && <button className="demo-link" onClick={enterDemo}><Sparkles size={15} /> {t("demo")} as {roles.find(([value]) => value === role)?.[1]}</button>}
        <div className="auth-switch">{type === "register" ? "Already have an account?" : "New to CareConnect?"} <button onClick={() => setAuthPage(type === "register" ? "login" : "register")}>{type === "register" ? t("signIn") : t("signUp")}</button></div>
        {supabase && <p className="auth-security"><ShieldCheck size={14} /> {t("signInSecurity")}</p>}
      </section>
    </main>
  );
}
function languageError(t) { return t("error"); }

function Dashboard({ user, data, requests, t, navigate, getLocation, sendSos, loading, pushToast, language }) {
  const firstName = (user.name || "").split(" ")[0] || t("welcome");
  const [showSos, setShowSos] = useState(false);
  const [sosLocation, setSosLocation] = useState(null);
  const [sosNote, setSosNote] = useState("");
  const pending = requests.filter((request) => request.status !== "Completed");
  const greeting = user.role === "volunteer" ? "Good to have you here," : user.role === "admin" ? "Welcome back," : `${t("overview")}`;
  const startSos = async () => { const position = await getLocation(); setSosLocation(position); setShowSos(true); };
  const actionCards = [
    ["Medicines", t("requestMedicines"), "card-mint", "assistance"], ["Groceries", t("requestGroceries"), "card-peach", "assistance"],
    ["Hospital visit", t("hospital"), "card-lavender", "assistance"], ["Transportation", t("transport"), "card-blue", "assistance"],
  ];
  return (
    <div className="dashboard-page">
      <div className="welcome-row"><div><div className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase()}</div>
        <h1>{greeting} <span>{firstName}{user.role === "elderly" || user.role === "family" ? "." : ""}</span></h1>
        <p>{user.role === "elderly" ? t("subtitle") : user.role === "volunteer" ? "Your kindness makes a real difference in the neighbourhood." : user.role === "admin" ? "Here’s what’s happening across your community today." : "Stay close to the people and care that matter."}</p></div>
        <div className="welcome-actions">
          {user.role === "elderly" && <button className="button button-primary" onClick={() => navigate("assistance")}><Plus size={17} /> {t("newRequest")}</button>}
          {user.role === "family" && <button className="button button-primary" onClick={() => navigate("assistance")}><Plus size={17} /> {t("newRequest")}</button>}
          {user.role === "volunteer" && <span className={`status-pill ${user.verified ? "pill-green" : "pill-amber"}`}><span className="status-dot" />{user.verified ? t("verified") : t("waiting")}</span>}
        </div>
      </div>
      {(user.role === "elderly" || user.role === "family") && <>
        <section className="request-panel"><div className="panel-heading"><div><div className="section-kicker">{t("helpOptions")}</div><h2>{t("whatHelp")}</h2></div><button className="text-link" onClick={() => navigate("assistance")}>{t("allHelp")} <ArrowRight size={15} /></button></div>
          <div className="quick-grid">{actionCards.map(([type, label, color, target]) => <button key={type} className={`quick-card ${color}`} onClick={() => { localStorage.setItem("careconnect-request-type", type); navigate(target); }}><span className="quick-icon">{iconFor(type, 22)}</span><span><strong>{label}</strong><small>{t("supportRequest")}</small></span><ArrowRight size={17} className="quick-arrow" /></button>)}</div>
        </section>
        <section className="sos-banner"><div className="sos-symbol"><Siren size={24} /></div><div className="sos-copy"><strong>{t("urgentRequest")}</strong><p>{t("urgentExplanation")}</p></div><button className="button button-sos" onClick={startSos} disabled={loading}><Siren size={18} /> {t("sendSos")}</button>
          <small className="sos-disclaimer">{t("sosNotice")}</small>
        </section>
        {user.role === "elderly" && <SpeechHelp t={t} navigate={navigate} getLocation={getLocation} sendSos={sendSos} pushToast={pushToast} language={language} loading={loading} />}
      </>}
      {user.role === "volunteer" && <section className="volunteer-callout"><span className="volunteer-callout-icon"><Heart size={22} /></span><div><strong>{t("readyToHelp")}</strong><p>{t("requestsReady")}</p></div><button className="button button-primary" onClick={() => navigate("requests")}>{t("seeNearby")} <ArrowRight size={16} /></button></section>}
      {user.role === "admin" && <div className="stats-grid">
        <StatCard icon={<Users size={20} />} label={t("users")} value={data.users.length} color="mint" />
        <StatCard icon={<ClipboardIcon size={20} />} label={t("openRequests")} value={data.requests.filter((item) => item.status !== "Completed").length} color="blue" />
        <StatCard icon={<Siren size={20} />} label={t("activeAlerts")} value={data.alerts.filter((item) => item.status === "Active").length} color="coral" />
        <StatCard icon={<ShieldCheck size={20} />} label={t("review")} value={data.users.filter((item) => item.role === "volunteer" && !item.verified && item.verification_status !== "rejected").length} color="violet" />
      </div>}
      <div className="dashboard-columns">
        <section className="content-card recent-card">        <div className="panel-heading compact"><div><div className="section-kicker">{user.role === "volunteer" ? t("readyToHelp") : t("keepingLoop")}</div><h2>{user.role === "volunteer" ? t("readyRequests") : t("myRequests")}</h2></div><button className="round-arrow" onClick={() => navigate("requests")} aria-label="View all requests"><ArrowRight size={18} /></button></div>
          {requests.length ? requests.slice(0, 3).map((item) => <RequestRow key={item.id} request={item} user={user} t={t} onClick={() => navigate("requests")} />) :
            <EmptyState t={t} onClick={() => navigate(user.role === "volunteer" ? "map" : "assistance")} button={user.role === "volunteer" ? "Explore the map" : t("newRequest")} />}
        </section>
        <section className="content-card care-card"><div className="care-art"><div className="care-heart"><Heart size={26} fill="currentColor" /></div><div className="care-spark spark-a">✳</div><div className="care-spark spark-b">✳</div><div className="care-person-one" /><div className="care-person-two" /></div>
          <div className="care-card-copy"><div className="section-kicker">A MOMENT FOR YOU</div><h3>Good care starts with feeling connected.</h3><p>Your people are just one message away.</p>
            <button className="text-link" onClick={() => navigate(user.role === "elderly" ? "profile" : "notifications")}>{user.role === "elderly" ? t("family") : t("notifications")} <ArrowRight size={15} /></button></div>
        </section>
      </div>
      {showSos && <SosDialog t={t} location={sosLocation} note={sosNote} setNote={setSosNote} onCancel={() => setShowSos(false)}
        onConfirm={async () => { setShowSos(false); await sendSos(sosLocation, sosNote); }} loading={loading} />}
    </div>
  );
}
function StatCard({ icon, label, value, color }) {
  return <div className="stat-card"><span className={`stat-icon ${color}`}>{icon}</span><div><small>{label}</small><strong>{value}</strong></div><span className="stat-trend"><Activity size={14} /></span></div>;
}
function SosDialog({ t, location, note, setNote, onCancel, onConfirm, loading }) {
  return <div className="modal-backdrop" role="presentation" onClick={(event) => event.target === event.currentTarget && onCancel()}>
    <section className="modal-card sos-modal" role="dialog" aria-modal="true" aria-labelledby="sos-title">
      <button className="modal-close" onClick={onCancel} aria-label={t("close")}><X size={19} /></button>
      <div className="modal-sos-icon"><Siren size={26} /></div><div className="eyebrow">{t("emergency")}</div><h2 id="sos-title">{t("emergencyConfirm")}</h2>
      <p>{t("sosNotice")}</p>
      <div className="location-confirmation"><MapPin size={16} /><span>{location ? t("locationAttached") : t("noLocationSos")}</span></div>
      <label className="field-label">{t("description")} <textarea value={note} onChange={(event) => setNote(event.target.value)} rows="2" placeholder={t("emergencyMessage")} /></label>
      <div className="modal-actions"><button className="button button-outline" onClick={onCancel}>{t("cancel")}</button><button className="button button-sos" onClick={onConfirm} disabled={loading}>{loading ? t("loading") : t("confirm")}</button></div>
    </section>
  </div>;
}
function SpeechHelp({ t, navigate, getLocation, sendSos, pushToast, language, loading }) {
  const [listening, setListening] = useState(false);
  const listen = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const instruction = t("helpVoice");
      if ("speechSynthesis" in window) {
        const speech = new SpeechSynthesisUtterance(instruction);
        speech.lang = language === "kn" ? "kn-IN" : "en-US";
        window.speechSynthesis.speak(speech);
      }
      pushToast(t("voiceUnavailable"), "error");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = language === "kn" ? "kn-IN" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onerror = (event) => {
      setListening(false);
      pushToast(event.error === "not-allowed" ? t("permissionMicrophone") : t("voiceNotRecognized"), "error");
    };
    recognition.onend = () => setListening(false);
    recognition.onresult = async (event) => {
      const phrase = event.results[0][0].transcript.toLowerCase();
      const match = phrase.match(/emergency|urgent|sos|ತುರ್ತು|ಅಪಾಯ/);
      const types = [
        [/medicine|medicines|tablet|ಔಷಧ/, "Medicines"],
        [/grocer|food|vegetable|ದಿನಸಿ|ತರಕಾರಿ/, "Groceries"],
        [/hospital|doctor|clinic|ಆಸ್ಪತ್ರೆ|ವೈದ್ಯ/, "Hospital visit"],
        [/transport|ride|taxi|ಚಾಲನೆ|ವಾಹನ/, "Transportation"],
      ];
      if (match) {
        const confirmed = window.confirm(t("emergencyConfirm"));
        if (confirmed) await sendSos(await getLocation(), phrase);
        else navigate("emergency");
        return;
      }
      const found = types.find(([pattern]) => pattern.test(phrase));
      if (!found) { pushToast(t("voiceNotRecognized"), "error"); return; }
      localStorage.setItem("careconnect-request-type", found[1]);
      navigate("assistance");
      if ("speechSynthesis" in window) {
        const speech = new SpeechSynthesisUtterance(`${found[1]} help. Please describe what you need.`);
        speech.lang = language === "kn" ? "kn-IN" : "en-US";
        window.speechSynthesis.speak(speech);
      }
    };
    try { recognition.start(); }
    catch (error) { setListening(false); pushToast(error.message || "Could not start voice recognition.", "error"); }
  };
  return <section className={`speech-card ${listening ? "speech-listening" : ""}`}>
    <span className="speech-icon"><Mic size={20} /></span><div><strong>{t("speak")}</strong><p>{t("helpVoice")} Visual buttons are always available.</p></div>
    <button className="button button-outline" onClick={listen} disabled={loading}><Mic size={16} />{listening ? "Listening…" : t("speak")}</button>
  </section>;
}
function RequestRow({ request, user, t, onClick }) {
  const statusKey = { Pending: "pending", Accepted: "accepted", "Volunteer Assigned": "assigned", "In Progress": "inProgress", Completed: "completed" }[request.status] || "pending";
  const type = request.request_type || request.type || "Assistance";
  return <button className="request-row" onClick={onClick}><span className={`request-row-icon ${request.priority?.toLowerCase() || "normal"}`}>{iconFor(type)}</span>
    <span className="request-row-main"><strong>{categoryText(type, t)}</strong><small>{request.description || t("supportRequest")} · {user.role === "admin" ? request.requester_name || t("requestOwner") : new Date(request.created_at || Date.now()).toLocaleDateString()}</small></span>
    <span className={`status-pill status-${(request.status || "Pending").toLowerCase().replaceAll(" ", "-")}`}><span className="status-dot" />{t(statusKey)}</span>
  </button>;
}
function EmptyState({ t, onClick, button }) {
  return <div className="empty-state"><div className="empty-icon"><Heart size={22} /></div><strong>{t("noRequests")}</strong><p>{t("noRequestsHint")}</p>{button && <button className="button button-outline small" onClick={onClick}>{button} <ArrowRight size={14} /></button>}</div>;
}

function PageHeader({ eyebrow, title, description, back, onBack, action }) {
  return <div className="page-header">{back && <button className="back-link" onClick={onBack}><ArrowLeft size={16} /> {back}</button>}
    <div><div className="section-kicker">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="page-header-action">{action}</div>}</div>;
}
function RequestPage({ t, onSubmit, getLocation, loading }) {
  const [type, setType] = useState(() => localStorage.getItem("careconnect-request-type") || "Medicines");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [position, setPosition] = useState(null);
  const [locationBusy, setLocationBusy] = useState(false);
  const [errorText, setErrorText] = useState("");
  const useGps = async () => {
    setLocationBusy(true);
    const result = await getLocation();
    setPosition(result);
    setLocationBusy(false);
    if (!result) setErrorText(t("permissionDenied"));
    else setErrorText("");
  };
  const send = async (event) => {
    event.preventDefault();
    if (!description.trim()) { setErrorText(t("requestEmpty")); return; }
    if (!address.trim() && !position) { setErrorText(t("permissionDenied")); return; }
    setErrorText("");
    setLocationBusy(true);
    try {
      const requestPosition = position || await geocodeArea(address.trim());
      if (!requestPosition) { setErrorText(t("areaNotFound")); return; }
      localStorage.removeItem("careconnect-request-type");
      await onSubmit({ type, description: description.trim(), address: address.trim(), location: requestPosition });
    } catch { setErrorText(t("areaLookupFailed")); }
    finally { setLocationBusy(false); }
  };
  return <div className="subpage">
    <PageHeader eyebrow={t("assistance")} title={t("requestTitle")} description={t("requestAssistanceDesc")} />
    <form className="content-card request-form" onSubmit={send}>
      <label className="field-label">{t("chooseHelp")}
        <div className="category-options">{categories.map((category) => <button key={category} type="button" className={`category-option ${type === category ? "selected" : ""}`} onClick={() => setType(category)}>{iconFor(category, 21)}<span>{categoryText(category, t)}</span></button>)}</div>
      </label>
      <label className="field-label">{t("description")}<textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder={t("medicineExample")} rows="4" maxLength="400" /></label>
      <div className="field-label">{t("location")}<p className="field-help">{t("privateLocation")} {t("areaSearchPrivacy")}</p>
        <button type="button" className={`location-button ${position ? "location-set" : ""}`} onClick={useGps} disabled={locationBusy}><Navigation size={17} />{locationBusy ? t("loading") : position ? t("currentLocationAdded") : t("currentLocation")}</button>
        <div className="or-divider"><span>OR</span></div>
        <input value={address} onChange={(event) => setAddress(event.target.value)} placeholder={t("manualArea")} maxLength="200" />
      </div>
      <div className="priority-preview"><ShieldCheck size={18} /><span><strong>{t("priority")}:</strong> {priorityText(priorityFor(type, description), t)} <small>Priority is based on the type of assistance requested.</small></span></div>
      {errorText && <p className="form-error" role="alert">{errorText}</p>}
      <div className="form-actions"><button type="submit" className="button button-primary button-large" disabled={loading || locationBusy}>{loading || locationBusy ? t("loading") : t("submit")} <ArrowRight size={17} /></button></div>
    </form>
  </div>;
}

function RequestsPage({ user, data, requests, t, updateRequest, navigate }) {
  const isHelper = user.role === "volunteer" || user.role === "admin";
  const volunteerAllowed = user.role === "admin" || user.verified === true;
  const sorted = [...requests].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  return <div className="subpage">
    <PageHeader eyebrow={t("welcomeCare")} title={t("requests")} description={user.role === "volunteer" ? t("volunteerRequestsDesc") : t("requestsDesc")} />
    {user.role === "volunteer" && !user.verified && <div className="notice-banner warning"><ShieldCheck size={19} /><span><strong>{t("reviewNeeded")}.</strong> {t("verifyBeforeRequests")}</span></div>}
    {sorted.length === 0 ? <div className="content-card"><EmptyState t={t} onClick={() => navigate("assistance")} button={isHelper ? "" : t("newRequest")} /></div> : <div className="requests-list">{sorted.map((request) => {
      const requestType = request.request_type || request.type || "Assistance";
      const currentStatus = request.status || "Pending";
      const isMine = request.requester_id === user.id;
      const assigned = request.volunteer_id === user.id;
      const canAccept = isHelper && volunteerAllowed && user.role === "volunteer" && user.availability && currentStatus === "Pending" && !(request.rejected_volunteer_ids || request.rejected_by || []).includes(user.id);
      const canUpdate = user.role === "admin" || assigned;
      const linkedName = data.users.find((person) => person.id === request.requester_id)?.name || request.requester_name || (isMine ? user.name : t("requestOwner"));
      return <article className="request-card" key={request.id}>
        <div className="request-card-head"><span className={`request-row-icon ${request.priority?.toLowerCase() || "normal"}`}>{iconFor(requestType)}</span>
          <div className="request-card-title"><div className="request-card-name">{categoryText(requestType, t)}<span className={`priority-label priority-${(request.priority || priorityFor(requestType, request.description)).toLowerCase()}`}>{priorityText(request.priority || priorityFor(requestType, request.description), t)}</span></div>
            <small>{isHelper ? `From ${linkedName}` : `Requested ${new Date(request.created_at || Date.now()).toLocaleString()}`}</small></div>
          <StatusBadge status={currentStatus} t={t} />
        </div>
        <p className="request-description">{request.description}</p>
        <div className="request-meta"><span><MapPin size={14} />{request.address || request.location?.address || (request.latitude ? t("assignedLocation") : t("locationUnshared"))}</span>
          {request.volunteer_id && <span><UserRound size={14} />{data.users.find((person) => person.id === request.volunteer_id)?.name || "Volunteer assigned"}</span>}
        </div>
        {(canAccept || canUpdate) && <div className="request-card-actions">
          {canAccept && <button className="button button-primary small" onClick={() => updateRequest(request, { status: "Volunteer Assigned", volunteer_id: user.id })}><Check size={15} />{t("accept")}</button>}
          {canAccept && <button className="button button-outline small" onClick={() => updateRequest(request, { rejected_by: [...(request.rejected_volunteer_ids || request.rejected_by || []), user.id] })}>{t("reject")}</button>}
          {canUpdate && currentStatus === "Accepted" && <button className="button button-primary small" onClick={() => updateRequest(request, { status: "In Progress" })}>{t("start")}</button>}
          {canUpdate && currentStatus === "Volunteer Assigned" && <button className="button button-primary small" onClick={() => updateRequest(request, { status: "In Progress" })}>{t("start")}</button>}
          {canUpdate && currentStatus === "In Progress" && <button className="button button-primary small" onClick={() => updateRequest(request, { status: "Completed" })}><Check size={15} />{t("complete")}</button>}
          {user.role === "admin" && currentStatus !== "Completed" && <select className="status-select" aria-label="Update request status" value={currentStatus} onChange={(event) => updateRequest(request, { status: event.target.value })}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>}
        </div>}
      </article>;
    })}</div>}
  </div>;
}
function StatusBadge({ status, t }) {
  const key = { Pending: "pending", Accepted: "accepted", "Volunteer Assigned": "assigned", "In Progress": "inProgress", Completed: "completed" }[status] || "pending";
  return <span className={`status-pill status-${status.toLowerCase().replaceAll(" ", "-")}`}><span className="status-dot" />{t(key)}</span>;
}

function MedicinePage({ user, data, t, saveReminder, deleteReminder, loading, pushToast }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", dosage: "", time: "08:00", frequency: "Daily" });
  const [notificationsEnabled, setNotificationsEnabled] = useState(typeof Notification !== "undefined" && Notification.permission === "granted");
  const mine = data.reminders.filter((reminder) => reminder.user_id === user.id || (user.role === "family" && reminder.user_id === user.linked_id));
  const save = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.dosage.trim() || !form.time) { pushToast("Please complete the medicine name, dosage and time.", "error"); return; }
    await saveReminder({ ...form, name: form.name.trim(), dosage: form.dosage.trim(), frequency: form.frequency }, editing);
    setForm({ name: "", dosage: "", time: "08:00", frequency: "Daily" }); setEditing(null);
  };
  const edit = (reminder) => {
    setEditing(reminder);
    setForm({ name: reminder.medicine_name || reminder.name, dosage: reminder.dosage, time: String(reminder.reminder_time || reminder.time).slice(0, 5), frequency: reminder.frequency || "Daily" });
  };
  const enableNotifications = async () => {
    if (!("Notification" in window)) { pushToast("Browser notifications are not supported here. On-screen reminders are still available.", "error"); return; }
    const permission = await Notification.requestPermission();
    setNotificationsEnabled(permission === "granted");
    if (permission === "granted") pushToast("Browser reminders are enabled.");
  };
  return <div className="subpage">
    <PageHeader eyebrow="A GENTLE NUDGE, RIGHT ON TIME" title={t("medicines")} description={t("medicineDesc")} action={<button className="button button-outline" onClick={enableNotifications}><Bell size={16} />{notificationsEnabled ? t("notifOn") : t("enableNotif")}</button>} />
    <div className="medicine-layout">
      <form className="content-card medicine-form" onSubmit={save}><div className="panel-heading compact"><div><div className="section-kicker">{editing ? t("edit") : "NEW REMINDER"}</div><h2>{editing ? "Update medicine" : t("addReminder")}</h2></div><div className="form-icon"><Clock3 size={20} /></div></div>
        <label className="field-label">{t("medicineName")}<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder={t("reminderExample")} required maxLength="100" /></label>
        <label className="field-label">{t("dosage")}<input value={form.dosage} onChange={(event) => setForm({ ...form, dosage: event.target.value })} placeholder={t("dosageExample")} required maxLength="100" /></label>
        <div className="form-two"><label className="field-label">{t("time")}<input type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} required /></label>
          <label className="field-label">{t("frequency")}<select value={form.frequency} onChange={(event) => setForm({ ...form, frequency: event.target.value })}><option value="Daily">{t("daily")}</option><option value="Weekly">{t("weekly")}</option></select></label></div>
        <button className="button button-primary button-full" disabled={loading}>{loading ? t("loading") : t("save")} <Check size={16} /></button>
        {editing && <button className="button button-quiet button-full" type="button" onClick={() => { setEditing(null); setForm({ name: "", dosage: "", time: "08:00", frequency: "Daily" }); }}>{t("cancel")}</button>}
      </form>
      <section className="content-card reminders-card"><div className="panel-heading compact"><div><div className="section-kicker">{t("comingUp")}</div><h2>{t("scheduleTitle")}</h2></div><span className="count-badge">{mine.length}</span></div>
        {mine.length ? <div className="reminder-list">{mine.sort((a, b) => (a.reminder_time || a.time).localeCompare(b.reminder_time || b.time)).map((item) => <article className="reminder-item" key={item.id}>
          <span className="reminder-time">{item.reminder_time || item.time}</span><span className="reminder-line" /><div className="reminder-info"><strong>{item.medicine_name || item.name}</strong><small>{item.dosage} · {item.frequency || "Daily"}</small></div>
          <button className="icon-btn" title={t("edit")} onClick={() => edit(item)}><Activity size={17} /></button><button className="icon-btn danger-icon" title={t("delete")} onClick={() => deleteReminder(item)}><X size={17} /></button>
        </article>)}</div> : <div className="empty-state"><div className="empty-icon"><CalendarDays size={21} /></div><strong>{t("noReminder")}</strong><p>{t("reminderHint")}</p></div>}
        <div className="notice-banner"><Bell size={16} /><span>{t("browserReminderNotice")}</span></div>
      </section>
    </div>
  </div>;
}

function EmergencyPage({ user, data, t, sendSos, getLocation, loading, updateAlert }) {
  const [showSos, setShowSos] = useState(false);
  const [position, setPosition] = useState(null);
  const [note, setNote] = useState("");
  const alerts = user.role === "admin" || user.role === "volunteer" ? data.alerts : data.alerts.filter((alert) => alert.elderly_id === user.id || (user.role === "family" && alert.elderly_id === user.linked_id));
  const confirmSos = async () => { const result = await getLocation(); setPosition(result); setShowSos(true); };
  return <div className="subpage">
    <PageHeader eyebrow={t("emergency")} title={t("emergency")} description={t("urgentExplanation")} />
    {(user.role === "elderly" || user.role === "family") && <section className="emergency-action-card"><div className="emergency-icon-large"><Siren size={30} /></div><div><h2>{t("urgentRequest")}</h2><p>{t("urgentExplanation")}</p><small>{t("sosNotice")}</small></div><button className="button button-sos button-large" onClick={confirmSos} disabled={loading}><Siren size={18} />{t("sendSos")}</button></section>}
    <section className="content-card alert-history"><div className="panel-heading compact"><div><div className="section-kicker">CARE TEAM ACTIVITY</div><h2>{user.role === "admin" || user.role === "volunteer" ? t("adminEmergency") : t("personalAlerts")}</h2></div><span className="count-badge">{alerts.filter((a) => a.status === "Active").length} {t("activeAlerts")}</span></div>
      {alerts.length ? alerts.map((alert) => <article className="alert-row" key={alert.id}><span className="alert-row-icon"><Siren size={19} /></span><div className="alert-row-info">            <strong>{alert.elderly_name || data.users.find((item) => item.id === alert.elderly_id)?.name || t("requestOwner")} {t("sosNeedsHelp")}</strong><small>{alert.message || t("urgentExplanation")} · {new Date(alert.created_at || Date.now()).toLocaleString()}</small>
        <small>{alert.latitude ? t("approximateLocation") : t("locationUnshared")}</small></div>
        <span className={`priority-label priority-critical`}>{alert.priority || "Critical"}</span>
        <span className={`status-pill ${alert.status === "Resolved" ? "pill-green" : alert.status === "Accepted" ? "status-accepted" : "pill-red"}`}><span className="status-dot" />{t(alert.status === "Resolved" ? "completed" : alert.status === "Accepted" ? "accepted" : "active")}</span>
        {alert.status === "Active" && user.role === "volunteer" && user.verified && user.availability && <button className="button button-primary small" onClick={() => updateAlert(alert, "Accepted")}>{t("accept")}</button>}
        {alert.status !== "Resolved" && (user.role === "admin" || alert.elderly_id === user.id || (user.role === "family" && user.linked_id === alert.elderly_id) || (user.role === "volunteer" && alert.accepted_by === user.id)) && <button className="button button-outline small" onClick={() => updateAlert(alert, "Resolved")}>{t("resolve")}</button>}
      </article>) : <div className="empty-state"><div className="empty-icon"><ShieldCheck size={22} /></div><strong>No active alerts</strong><p>If an SOS is sent, it will appear here for authorized helpers.</p></div>}
    </section>
    {showSos && <SosDialog t={t} location={position} note={note} setNote={setNote} onCancel={() => setShowSos(false)} onConfirm={async () => { setShowSos(false); await sendSos(position, note); }} loading={loading} />}
  </div>;
}

function MapPage({ user, requests, volunteers, loc, setLoc, updateData, t, getLocation }) {
  const [position, setPosition] = useState(loc || null);
  const [gpsStatus, setGpsStatus] = useState("");
  const [area, setArea] = useState("");
  const [searching, setSearching] = useState(false);
  const nearby = requests.filter((request) => (request.latitude != null && request.longitude != null
    || request.location?.lat != null && request.location?.lng != null) && request.status !== "Completed");
  const mapCenter = position ? [position.lat, position.lng] : [20.5937, 78.9629];
  const requestIcon = L.divIcon({ className: "map-pin-wrap", html: '<span class="map-pin"><i></i></span>', iconSize: [26, 34], iconAnchor: [13, 30] });
  const volunteerIcon = L.divIcon({ className: "map-pin-wrap", html: '<span class="map-volunteer-pin"><i></i></span>', iconSize: [26, 34], iconAnchor: [13, 30] });
  const locate = async () => {
    const result = await getLocation();
    if (result) { setPosition(result); setGpsStatus(""); }
    else setGpsStatus(t("permissionDenied"));
  };
  const findArea = async (event) => {
    event.preventDefault();
    if (!area.trim()) return;
    setSearching(true);
    setGpsStatus("");
    try {
      const result = await geocodeArea(area.trim());
      if (!result) { setGpsStatus(t("areaNotFound")); return; }
      setPosition(result);
      setLoc(result);
      if (supabase) {
        const { error } = await supabase.from("users").update({ latitude: result.lat, longitude: result.lng }).eq("id", user.id);
        if (error) throw error;
        const [requestsResult, volunteersResult] = await Promise.all([
          supabase.from("assistance_requests").select("*").order("created_at", { ascending: false }),
          user.role === "elderly" || user.role === "family"
            ? supabase.rpc("nearby_volunteer_directory")
            : Promise.resolve({ data: [], error: null }),
        ]);
        if (requestsResult.error) throw requestsResult.error;
        if (volunteersResult.error) throw volunteersResult.error;
        updateData((old) => ({
          ...old,
          requests: requestsResult.data || [],
          users: user.role === "elderly" || user.role === "family"
            ? [...old.users.filter((person) => person.role !== "volunteer"), ...(volunteersResult.data || [])]
            : old.users,
        }));
      }
    } catch { setGpsStatus(t("areaLookupFailed")); }
    finally { setSearching(false); }
  };
  return <div className="subpage">
    <PageHeader eyebrow="LOCAL PEOPLE, READY TO HELP" title={t("map")} description={t("mapLocationPrivacy")} action={<button className="button button-outline" onClick={locate}><Navigation size={16} />{t("currentLocation")}</button>} />
    {gpsStatus && <div className="notice-banner warning"><MapPin size={17} /><span>{gpsStatus} Nearby results are limited until you share a location.</span></div>}
    <section className="map-layout">
      <div className="map-wrap">
        <MapContainer center={mapCenter} zoom={position ? 12 : 4} scrollWheelZoom={false} key={`${mapCenter[0]}-${mapCenter[1]}`}>
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {position && <Marker position={[position.lat, position.lng]}><Popup>Your current location</Popup></Marker>}
          {nearby.map((request) => {
            const lat = request.latitude ?? request.location?.lat;
            const lng = request.longitude ?? request.location?.lng;
            return <Marker key={request.id} position={[lat, lng]} icon={requestIcon}><Popup><strong>{request.request_type || request.type}</strong><br />{request.priority || priorityFor(request.request_type || request.type)} priority</Popup></Marker>;
          })}
          {volunteers.filter((person) => person.latitude != null && person.longitude != null).map((person) => <Marker key={person.id} position={[person.latitude, person.longitude]} icon={volunteerIcon}><Popup><strong>{t("verifiedVolunteer")}</strong><br />{person.name}</Popup></Marker>)}
        </MapContainer>
        {!position && <div className="map-empty-overlay"><span><MapPin size={18} /></span><strong>{t("shareLocation")}</strong><small>{t("allowGps")}</small><button className="button button-primary small" onClick={locate}>{t("currentLocation")}</button></div>}
        <div className="map-legend"><span><i className="legend-you" /> You</span><span><i className="legend-help" /> Help request</span><span><i className="legend-volunteer" /> Verified volunteer</span></div>
      </div>
      <aside className="map-side content-card"><div className="panel-heading compact"><div><div className="section-kicker">{t("localSupport")}</div><h2>{t("mapActivity")}</h2></div><Compass size={19} /></div>
        <p className="field-help">{t("mapLocationPrivacy")}</p>
        <form className="area-search-form" onSubmit={findArea}><label className="field-label">{t("areaSearch")}<input value={area} onChange={(event) => setArea(event.target.value)} placeholder={t("manualArea")} maxLength="120" /></label><small>{t("areaSearchPrivacy")}</small><button className="button button-outline small" disabled={searching || !area.trim()}><MapPin size={14} />{searching ? t("loading") : t("searchArea")}</button></form>
        {user.role === "volunteer" && !user.verified && <div className="notice-banner warning"><ShieldCheck size={17} /><span>{t("verifyBeforeRequests")}</span></div>}
        {user.role === "volunteer" && user.verified && nearby.length ? nearby.slice(0, 5).map((request) => {
          const point = { lat: request.latitude ?? request.location?.lat, lng: request.longitude ?? request.location?.lng };
          const km = getDistance(position, point);
          return <div className="map-request" key={request.id}><span className="map-request-icon">{iconFor(request.request_type || request.type, 18)}</span><div><strong>{categoryText(request.request_type || request.type, t)}</strong><small>{priorityText(request.priority || priorityFor(request.request_type || request.type), t)} · {t("priority")}{km != null ? ` · ${km.toFixed(1)} km away` : ""}</small></div></div>;
        }) : <div className="map-side-empty"><MapPin size={20} /><strong>{user.role === "volunteer" ? t("noRequestsArea") : "Your community is here"}</strong><small>{t("newRequests")}</small></div>}
      </aside>
    </section>
  </div>;
}

function NotificationsPage({ user, data, t, updateData }) {
  const items = data.notifications.filter((item) => !item.user_id || item.user_id === user.id);
  const markRead = async (item) => {
    try {
      if (supabase && item.user_id) {
        const { error } = await supabase.from("notifications").update({ read: true }).eq("id", item.id);
        if (error) throw error;
      }
      updateData((old) => ({ ...old, notifications: old.notifications.map((notice) => notice.id === item.id ? { ...notice, read: true } : notice) }));
    } catch (error) { window.alert(error.message || t("error")); }
  };
  return <div className="subpage">
    <PageHeader eyebrow="IMPORTANT UPDATES, ALL IN ONE PLACE" title={t("notifications")} description={t("notificationDescription")} action={items.some((item) => !item.read) && <button className="button button-outline" onClick={() => items.filter((item) => !item.read).forEach(markRead)}>{t("markRead")}</button>} />
    <section className="content-card notification-list">
      {items.length ? items.map((item) => <article className={`notification-item ${item.read ? "" : "unread"}`} key={item.id}><span className={`notification-icon ${item.type === "sos" ? "notification-sos" : ""}`}>{item.type === "sos" ? <Siren size={19} /> : <Bell size={19} />}</span>
        <div><strong>{item.type === "sos" ? "Emergency SOS alert" : "CareConnect update"}</strong><p>{item.message}</p><small>{new Date(item.created_at || Date.now()).toLocaleString()}</small></div>
        {!item.read && <button className="text-link" onClick={() => markRead(item)}>{t("markRead")}</button>}
      </article>) : <div className="empty-state"><div className="empty-icon"><Bell size={21} /></div><strong>{t("notificationEmpty")}</strong><p>{t("notificationsEmptyDescription")}</p></div>}
    </section>
  </div>;
}

function VolunteerPage({ user, data, t, updateData, updateUser, pushToast }) {
  const isAdmin = user.role === "admin";
  const [details, setDetails] = useState(user.volunteer_details || "");
  const pending = data.users.filter((person) => person.role === "volunteer" && !person.verified && person.verification_status !== "rejected");
  const updateAvailability = async () => {
    const next = !user.availability;
    try {
      if (supabase) {
        const { error } = await supabase.from("users").update({ availability: next }).eq("id", user.id);
        if (error) throw error;
      }
      const updated = { ...user, availability: next };
      updateUser(updated);
      updateData((old) => ({ ...old, users: old.users.map((person) => person.id === user.id ? updated : person) }));
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  const submitVerification = async (event) => {
    event.preventDefault();
    try {
      if (supabase) {
        const { error } = await supabase.from("volunteers").upsert({ user_id: user.id, details: details.trim(), verification_status: "pending" });
        if (error) throw error;
      }
      const updated = { ...user, volunteer_details: details.trim(), verification_status: "pending" };
      updateUser(updated);
      updateData((old) => ({ ...old, users: old.users.map((person) => person.id === user.id ? updated : person) }));
      pushToast("Your details have been sent to an admin for review.");
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  const review = async (person, approved) => {
    try {
      if (supabase) {
        const { error } = await supabase.from("users").update({ verified: approved }).eq("id", person.id);
        if (error) throw error;
        const { error: volunteerError } = await supabase.from("volunteers").update({ verification_status: approved ? "verified" : "rejected" }).eq("user_id", person.id);
        if (volunteerError) throw volunteerError;
      }
      updateData((old) => ({ ...old, users: old.users.map((item) => item.id === person.id ? { ...item, verified: approved, verification_status: approved ? "verified" : "rejected" } : item) }));
      pushToast(approved ? `${person.name} is now verified.` : `Verification declined for ${person.name}.`);
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  return <div className="subpage">
    <PageHeader eyebrow="TRUST BUILDS COMMUNITY" title={isAdmin ? t("review") : t("volunteerCheck")} description={isAdmin ? "Review volunteer profiles before they can accept assistance requests." : "Share a little about yourself so your community can know you’re a trusted helper."} />
    {!isAdmin ? <>
      <section className="verification-status-card"><div className={`verification-symbol ${user.verified ? "verified" : ""}`}><ShieldCheck size={27} /></div><div><div className="section-kicker">{t("volunteerStatus")}</div><h2>{user.verified ? t("verified") : user.verification_status === "rejected" ? "Please update your details" : t("waiting")}</h2><p>{user.verified ? "You can now view and accept requests from your community." : "An admin will review your details. You can’t accept real requests until approved."}</p></div><span className={`status-pill ${user.verified ? "pill-green" : "pill-amber"}`}><span className="status-dot" />{user.verified ? "Active" : "Pending"}</span></section>
      <section className="content-card volunteer-settings"><div className="panel-heading compact"><div><div className="section-kicker">YOUR AVAILABILITY</div><h2>Ready to lend a hand?</h2></div><button className={`availability-toggle ${user.availability ? "toggle-on" : ""}`} onClick={updateAvailability} aria-pressed={!!user.availability}><span />{user.availability ? t("available") : t("unavailable")}</button></div>
        <p className="field-help">Turn availability on or off whenever your plans change. You can still update your profile when unavailable.</p></section>
      {!user.verified && <form className="content-card verification-form" onSubmit={submitVerification}><div className="panel-heading compact"><div><div className="section-kicker">A FEW WORDS ABOUT YOU</div><h2>{t("verifyDetails")}</h2></div></div>
        <label className="field-label">Experience or community affiliation<textarea value={details} onChange={(event) => setDetails(event.target.value)} rows="4" maxLength="800" placeholder="How would you like to help? Have you volunteered in your community before?" required /></label>
        <button className="button button-primary" type="submit">{t("submitVerification")} <ArrowRight size={16} /></button></form>}
    </> : <section className="content-card admin-review"><div className="panel-heading compact"><div><div className="section-kicker">COMMUNITY SAFETY</div><h2>Volunteers awaiting review</h2></div><span className="count-badge">{pending.length} to review</span></div>
      {pending.length ? pending.map((person) => <article className="volunteer-review-row" key={person.id}><span className="avatar">{(person.name || "V")[0].toUpperCase()}</span><div><strong>{person.name}</strong><small>{person.email}</small><p>{person.volunteer_details || "No verification details provided."}</p></div><div className="review-actions"><button className="button button-primary small" onClick={() => review(person, true)}><Check size={15} />{t("approve")}</button><button className="button button-outline small" onClick={() => review(person, false)}>{t("rejectVolunteer")}</button></div></article>) : <div className="empty-state"><div className="empty-icon"><ShieldCheck size={21} /></div><strong>All caught up</strong><p>New volunteer applications will appear here.</p></div>}
    </section>}
  </div>;
}

function ProfilePage({ user, data, t, updateData, updateUser, pushToast }) {
  const [name, setName] = useState(user.name || "");
  const [familyEmail, setFamilyEmail] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [invite, setInvite] = useState("");
  const linkedUser = data.users.find((person) => person.id === user.linked_id);
  const linkedFamily = data.users.filter((person) => person.linked_id === user.id && person.role === "family");
  const saveProfile = async (event) => {
    event.preventDefault();
    if (!name.trim()) { pushToast("Please enter your name.", "error"); return; }
    try {
      if (supabase) {
        const { error } = await supabase.from("users").update({ name: name.trim() }).eq("id", user.id);
        if (error) throw error;
      }
      const updated = { ...user, name: name.trim() };
      updateUser(updated);
      if (!supabase) localStorage.setItem(SESSION, JSON.stringify(updated));
      updateData((old) => ({ ...old, users: old.users.map((person) => person.id === user.id ? updated : person) }));
      pushToast("Your profile has been updated.");
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  const linkFamilyEmail = async (event) => {
    event.preventDefault();
    const family = data.users.find((person) => person.email === familyEmail.trim().toLowerCase() && person.role === "family");
    if (supabase) { pushToast("For secure linking, share a family invite code from your profile.", "error"); return; }
    if (!family) { pushToast("We couldn't find a registered family member with that email.", "error"); return; }
    const updatedFamily = { ...family, linked_id: user.id };
    updateData((old) => ({ ...old, users: old.users.map((person) => person.id === family.id ? updatedFamily : person) }));
    setFamilyEmail("");
    pushToast(`${family.name} is now connected to your account.`);
  };
  const makeInvite = async () => {
    try {
      if (supabase) {
        const { data: result, error } = await supabase.rpc("create_family_invite");
        if (error) throw error;
        setInvite(result);
      } else {
        const code = Math.random().toString(36).slice(2, 9).toUpperCase();
        updateData((old) => ({ ...old, invites: [...(old.invites || []).filter((item) => item.elderly_id !== user.id), { code, elderly_id: user.id }] }));
        setInvite(code);
      }
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  const joinInvite = async (event) => {
    event.preventDefault();
    try {
      if (supabase) {
        const { data: result, error } = await supabase.rpc("link_family_member", { invite_code_input: inviteCode.trim().toUpperCase() });
        if (error) throw error;
        const updated = { ...user, linked_id: result };
        updateUser(updated);
        const { data: linkedProfile, error: linkedError } = await supabase.from("users").select("*").eq("id", result).single();
        if (linkedError) throw linkedError;
        updateData((old) => ({ ...old, users: [...old.users.filter((person) => person.id !== result), linkedProfile] }));
      } else {
        const invitation = (data.invites || []).find((item) => item.code === inviteCode.trim().toUpperCase());
        if (!invitation) { pushToast("That invite code isn’t valid. Please check with your family member.", "error"); return; }
        const updated = { ...user, linked_id: invitation.elderly_id };
        updateUser(updated);
        localStorage.setItem(SESSION, JSON.stringify(updated));
        updateData((old) => ({ ...old, users: old.users.map((person) => person.id === user.id ? updated : person) }));
      }
      setInviteCode("");
      pushToast("You’re now connected to your family member.");
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  return <div className="subpage">
    <PageHeader eyebrow="YOUR ACCOUNT, YOUR WAY" title={t("profile")} description={t("profileDescription")} />
    <div className="profile-layout"><form className="content-card profile-form" onSubmit={saveProfile}><div className="profile-avatar"><span className="avatar avatar-large">{(user.name || "C")[0].toUpperCase()}</span><div><strong>{user.name}</strong><small>{roleText(user.role, t)}</small></div></div>
      <label className="field-label">{t("name")}<input value={name} onChange={(event) => setName(event.target.value)} maxLength="100" required /></label>
      <label className="field-label">{t("email")}<input value={user.email || ""} readOnly /><small className="field-help">Email is managed by your sign-in provider.</small></label>
      <div className="profile-role"><span className="profile-role-icon"><UserRound size={18} /></span><span><small>{t("accountType")}</small><strong>{roleText(user.role, t)}</strong></span></div>
      <button className="button button-primary" type="submit">{t("save")} <Check size={16} /></button>
    </form>
    <section className="content-card family-link-card"><div className="panel-heading compact"><div><div className="section-kicker">CARE GOES BOTH WAYS</div><h2>{t("family")}</h2></div><span className="family-icon"><Users size={20} /></span></div>
      {user.role === "elderly" && <><p>{t("linkedFamilyInvite")}</p>
        {invite && <div className="invite-code"><span>{invite}</span><button className="button button-outline small" onClick={async () => {
          try { if (!navigator.clipboard) throw new Error("Clipboard access is unavailable. Select and copy the code manually."); await navigator.clipboard.writeText(invite); pushToast("Invite code copied."); }
          catch (error) { pushToast(error.message, "error"); }
        }}><Check size={14} />Copy code</button></div>}
        <button className="button button-primary" onClick={makeInvite}>{invite ? "Create a new invite code" : "Create family invite code"} <ArrowRight size={15} /></button>
        <div className="linked-family-list">{linkedFamily.length ? linkedFamily.map((person) => <div className="linked-person" key={person.id}><span className="avatar">{person.name[0]}</span><span><strong>{person.name}</strong><small>{person.email}</small></span><CheckCircle2 size={17} /></div>) : <div className="field-help">Family members connected to your account will appear here.</div>}</div>
        {!supabase && <form className="inline-form" onSubmit={linkFamilyEmail}><label className="field-label">{t("linkedPerson")}<input type="email" value={familyEmail} onChange={(event) => setFamilyEmail(event.target.value)} placeholder="family@example.com" /></label><button className="button button-outline small">{t("link")}</button></form>}
      </>}
      {user.role === "family" && <><p>{t("familyJoinHint")}</p>{linkedUser ? <div className="linked-person"><span className="avatar">{linkedUser.name[0]}</span><span><strong>{linkedUser.name}</strong><small>{linkedUser.email}</small></span><CheckCircle2 size={17} /></div> : <form className="inline-form" onSubmit={joinInvite}><label className="field-label">{t("inviteCode")}<input value={inviteCode} onChange={(event) => setInviteCode(event.target.value)} placeholder="e.g. 4K2M8QD" maxLength="12" required /></label><button className="button button-primary small">{t("link")}</button></form>}</>}
      {(user.role === "volunteer" || user.role === "admin") && <p>Your account is set up as a {roleLabels[user.role]?.toLowerCase()} account. Contact an admin if you need to change your role.</p>}
    </section></div>
  </div>;
}

function AdminUsersPage({ user, data, updateData, t, pushToast }) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const people = data.users.filter((person) => person.id !== user?.id
    && (roleFilter === "all" || person.role === roleFilter)
    && `${person.name} ${person.email}`.toLowerCase().includes(query.toLowerCase()));
  const toggleAvailability = async (person) => {
    try {
      if (supabase) {
        const { error } = await supabase.from("users").update({ availability: !person.availability }).eq("id", person.id);
        if (error) throw error;
      }
      updateData((old) => ({ ...old, users: old.users.map((item) => item.id === person.id ? { ...item, availability: !item.availability } : item) }));
      pushToast(`${person.name}’s volunteer availability was updated.`);
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  return <div className="subpage">
    <PageHeader eyebrow="COMMUNITY DIRECTORY" title="Manage users" description="Review registered community accounts and manage volunteer availability." />
    <section className="content-card admin-users-card"><div className="admin-user-filters"><input aria-label="Search users" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or email" />
      <select aria-label="Filter by role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option value="all">All roles</option>{Object.entries(roleLabels).filter(([role]) => role !== "admin").map(([role, label]) => <option value={role} key={role}>{label}</option>)}</select>
      <span className="count-badge">{people.length} {t("users").toLowerCase()}</span></div>
      {people.length ? <div className="admin-user-list">{people.map((person) => <article className="admin-user-row" key={person.id}><span className="avatar">{(person.name || "C")[0].toUpperCase()}</span><div className="admin-user-info"><strong>{person.name}</strong><small>{person.email}</small></div>
        <span className="role-tag">{roleLabels[person.role] || person.role}</span>
        {person.role === "volunteer" ? <div className="admin-volunteer-status"><span className={`status-pill ${person.verified ? "pill-green" : "pill-amber"}`}><span className="status-dot" />{person.verified ? t("verified") : t("waiting")}</span>
          <button className={`button small ${person.availability ? "button-outline" : "button-quiet"}`} onClick={() => toggleAvailability(person)}>{person.availability ? "Pause availability" : "Enable availability"}</button></div>
          : <span className="status-pill pill-green"><span className="status-dot" />Active</span>}
      </article>)}</div> : <div className="empty-state"><div className="empty-icon"><Users size={21} /></div><strong>No accounts found</strong><p>Try changing your search or role filter.</p></div>}
      <div className="notice-banner"><ShieldCheck size={16} /><span>Account passwords are handled by Supabase Auth and are never visible here. Volunteer verification is managed in the verification page.</span></div>
    </section>
  </div>;
}

function FeedbackPage({ user, data, t, updateData, pushToast }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);
  const [requestId, setRequestId] = useState("");
  if (user.role === "admin") {
    return <div className="subpage">
      <PageHeader eyebrow="COMMUNITY VOICE" title="Feedback & reports" description="Read feedback submitted by people in the CareConnect community." />
      <section className="content-card feedback-admin-list"><div className="panel-heading compact"><div><div className="section-kicker">USER REPORTS</div><h2>Feedback received</h2></div><span className="count-badge">{data.feedback.length} total</span></div>
        {data.feedback.length ? data.feedback.map((item) => <article className="admin-feedback-row" key={item.id}><span className="feedback-rating">★ {item.rating}/5</span><div><strong>{data.users.find((person) => person.id === item.user_id)?.name || "Community member"}</strong><small>{new Date(item.created_at || Date.now()).toLocaleString()}</small><p>{item.comments || item.comment || "No written comment."}</p></div></article>)
          : <div className="empty-state"><div className="empty-icon"><MessageCircle size={21} /></div><strong>No feedback yet</strong><p>Feedback from users will appear here.</p></div>}
      </section>
    </div>;
  }
  if (user.role === "volunteer") {
    const reviews = data.feedback.filter((entry) => entry.volunteer_id === user.id);
    const average = reviews.length ? (reviews.reduce((sum, entry) => sum + Number(entry.rating), 0) / reviews.length).toFixed(1) : "—";
    return <div className="subpage">
      <PageHeader eyebrow="YOUR COMMUNITY APPRECIATES YOU" title={t("volunteerRatings")} description="Feedback from people you’ve helped is shared here." />
      <section className="volunteer-rating-summary"><div className="rating-summary-icon">★</div><div><span className="section-kicker">{t("averageRating")}</span><strong>{average}<small>/ 5</small></strong><p>{reviews.length} {t("ratingCount")}</p></div></section>
      <section className="content-card feedback-admin-list"><div className="panel-heading compact"><div><div className="section-kicker">COMMUNITY FEEDBACK</div><h2>{t("volunteerRatings")}</h2></div><span className="count-badge">{reviews.length}</span></div>
        {reviews.length ? reviews.map((entry) => <article className="admin-feedback-row" key={entry.id}><span className="feedback-rating">★ {entry.rating}/5</span><div><strong>{data.users.find((person) => person.id === entry.user_id)?.name || "Community member"}</strong><small>{new Date(entry.created_at || Date.now()).toLocaleString()}</small><p>{entry.comments || entry.comment || "No written comment."}</p></div></article>)
          : <div className="empty-state"><div className="empty-icon"><Heart size={21} /></div><strong>{t("noRatings")}</strong><p>Ratings are shared after a completed request.</p></div>}
      </section>
    </div>;
  }
  const completedRequests = data.requests.filter((item) => item.status === "Completed" && item.volunteer_id);
  const submit = async (event) => {
    event.preventDefault();
    if (!rating) { pushToast("Please choose a rating before sending.", "error"); return; }
    try {
      const request = completedRequests.find((item) => item.id === requestId);
      const feedback = { id: crypto.randomUUID(), user_id: user.id, rating, comment: comment.trim(), comments: comment.trim(), request_id: request?.id || null, volunteer_id: request?.volunteer_id || null, created_at: new Date().toISOString() };
      if (supabase) {
        const { data: row, error } = await supabase.from("feedback").insert({
          user_id: user.id, request_id: request?.id || null, volunteer_id: request?.volunteer_id || null,
          rating, comments: comment.trim() || null,
        }).select().single();
        if (error) throw error;
        feedback.id = row.id;
      }
      updateData((old) => ({ ...old, feedback: [feedback, ...old.feedback] }));
      setSent(true); setRating(0); setComment(""); setRequestId(""); pushToast("Thank you for sharing your experience.");
    } catch (error) { pushToast(error.message || t("error"), "error"); }
  };
  const previous = data.feedback.filter((entry) => entry.user_id === user.id);
  return <div className="subpage">
    <PageHeader eyebrow="YOUR VOICE MATTERS" title={t("feedback")} description={t("feedbackDesc")} />
    <div className="feedback-layout"><form className="content-card feedback-form" onSubmit={submit}><div className="feedback-symbol"><Heart size={25} fill="currentColor" /></div><h2>{t("rating")}</h2><p>{t("feedbackDesc")}</p>
      {completedRequests.length > 0 && <label className="field-label">{t("completedRequest")}<select value={requestId} onChange={(event) => setRequestId(event.target.value)}><option value="">{t("noRequestSelected")}</option>{completedRequests.map((item) => <option value={item.id} key={item.id}>{categoryText(item.request_type || item.type, t)}{item.description ? ` — ${item.description.slice(0, 40)}` : ""}</option>)}</select></label>}
      <div className="rating-options" role="radiogroup" aria-label="Rate your experience">{[1, 2, 3, 4, 5].map((score) => <button key={score} type="button" className={`rating-option ${rating >= score ? "selected" : ""}`} onClick={() => setRating(score)} aria-label={`${score} out of 5`} aria-pressed={rating === score}>★</button>)}</div>
      <label className="field-label">{t("comment")}<textarea value={comment} onChange={(event) => setComment(event.target.value)} rows="4" maxLength="800" placeholder="What went well? What could we make easier?" /></label>
      <button className="button button-primary" type="submit">{t("submitFeedback")} <ArrowRight size={16} /></button>{sent && <p className="inline-success"><CheckCircle2 size={16} /> Thank you — your feedback was received.</p>}
    </form><div className="content-card feedback-prompt"><span><MessageCircle size={22} /></span><h3>{t("carePromptTitle")}</h3><p>{t("carePromptText")}</p>{previous.length > 0 && <small>{previous.length} {t("total")}</small>}</div></div>
  </div>;
}

export default App;
