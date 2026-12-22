export type Lang = 'en' | 'guj';

// Flat key → { en, guj } strings for the /me and /me/family/[id] pages
// (and the Payments component they embed). Only pages that opt in via the
// `lang` param/prop are translated — everything else stays English.
export const dict = {
	loading: { en: 'Loading…', guj: 'લોડ થઈ રહ્યું છે…' },
	logOut: { en: 'Log out', guj: 'લૉગ આઉટ' },
	logOutConfirm: { en: 'Do you want to log out?', guj: 'શું તમે લૉગ આઉટ કરવા માંગો છો?' },
	head: { en: 'Head', guj: 'વડા' },
	greeting: { en: 'Hi, {name}', guj: 'નમસ્તે, {name}' },
	amountDue: { en: 'Amount due', guj: 'બાકી રકમ' },
	creditBalance: { en: 'Credit balance', guj: 'જમા રકમ' },
	amountFrom: { en: 'From', guj: 'આમના તરફથી' },
	toBePaid: { en: 'to be paid', guj: 'ચૂકવવાની બાકી' },
	inCredit: { en: 'in credit', guj: 'જમા' },
	allSettled: { en: 'All settled ✓', guj: 'સંપૂર્ણ ચૂકવેલ ✓' },
	amountToPay: { en: 'Amount to pay', guj: 'ચૂકવવાની રકમ' },
	quickSelectAmount: { en: 'Or pick an amount', guj: 'અથવા રકમ પસંદ કરો' },
	pay: { en: 'Pay', guj: 'ચૂકવો' },
	pleaseWait: { en: 'Please wait…', guj: 'કૃપા કરી રાહ જુઓ…' },
	changeAmountHint: {
		en: 'Your due amount is filled in — you can change it.',
		guj: 'તમારી બાકી રકમ ભરેલી છે — તમે તેને બદલી શકો છો.'
	},
	verifyingPayment: { en: 'Verifying payment…', guj: 'ચુકવણીની ચકાસણી થઈ રહી છે…' },
	paymentSuccessful: { en: 'Payment successful', guj: 'ચુકવણી સફળ થઈ' },
	paymentReceivedReview: {
		en: 'Payment received. It will reflect in your account after admin review.',
		guj: 'ચુકવણી મળી ગઈ છે. એડમિન સમીક્ષા પછી તે તમારા ખાતામાં દેખાશે.'
	},
	paymentReceivedShortly: {
		en: 'Payment received. It will reflect shortly.',
		guj: 'ચુકવણી મળી ગઈ છે. તે થોડી વારમાં દેખાશે.'
	},
	paymentCancelled: { en: 'Payment cancelled.', guj: 'ચુકવણી રદ કરવામાં આવી.' },
	paymentFailed: {
		en: 'Payment failed: {reason}. Please try again.',
		guj: 'ચુકવણી નિષ્ફળ: {reason}. ફરી પ્રયાસ કરો.'
	},
	paymentVerifyFailed: {
		en: 'Could not verify payment. Contact support if money was deducted.',
		guj: 'ચુકવણીની ચકાસણી થઈ શકી નથી. જો પૈસા કપાયા હોય તો સપોર્ટનો સંપર્ક કરો.'
	},
	chooseUpiApp: { en: 'Choose a UPI app', guj: 'UPI એપ પસંદ કરો' },
	close: { en: 'Close', guj: 'બંધ કરો' },
	useAnotherApp: { en: 'Use another payment app', guj: 'બીજી ચુકવણી એપ વાપરો' },
	appNotInstalled: {
		en: "isn't installed on your device",
		guj: 'તમારા ડિવાઇસમાં ઇન્સ્ટોલ કરેલ નથી'
	},
	uploadScreenshotHeading: { en: 'Upload payment screenshot', guj: 'ચુકવણીનો સ્ક્રીનશોટ અપલોડ કરો' },
	paidAlreadyNotice: {
		en: "Paid already? Your due will be updated within 24–48 hours — it doesn't happen automatically.",
		guj: 'પહેલેથી ચૂકવ્યું છે? તમારી બાકી રકમ 24-48 કલાકમાં અપડેટ થશે — તે આપમેળે થતું નથી.'
	},
	screenshotSubmitted: {
		en: "Submitted — thanks, we'll verify it.",
		guj: 'સબમિટ થયું — આભાર, અમે તેની ચકાસણી કરીશું.'
	},
	closingIn: { en: 'Closing in', guj: 'બંધ થશે' },
	readyToSubmit: { en: 'Ready to submit', guj: 'સબમિટ કરવા તૈયાર' },
	submit: { en: 'Submit', guj: 'સબમિટ કરો' },
	submitting: { en: 'Submitting…', guj: 'સબમિટ થઈ રહ્યું છે…' },
	uploadScreenshot: { en: 'Upload payment screenshot', guj: 'ચુકવણીનો સ્ક્રીનશોટ અપલોડ કરો' },
	errFileSize: {
		en: 'File size must be less than 5MB',
		guj: 'ફાઇલનું કદ 5MB કરતાં ઓછું હોવું જોઈએ'
	},
	errFileType: {
		en: 'Only JPG or PNG screenshots are allowed',
		guj: 'ફક્ત JPG અથવા PNG સ્ક્રીનશોટની મંજૂરી છે'
	},
	errUploadFailed: {
		en: 'Upload failed. Please try again.',
		guj: 'અપલોડ નિષ્ફળ થયું. ફરી પ્રયાસ કરો.'
	},
	home: { en: 'Home', guj: 'હોમ' },
	profile: { en: 'Profile', guj: 'પ્રોફાઇલ' },
	familyMembers: { en: 'Family members', guj: 'પરિવારના સભ્યો' },
	you: { en: 'you', guj: 'તમે' },
	due: { en: 'due', guj: 'બાકી' },
	credit: { en: 'credit', guj: 'જમા' },
	settled: { en: 'settled', guj: 'ચૂકતે' },
	view: { en: 'View', guj: 'જુઓ' },
	details: { en: 'Details', guj: 'વિગતો' },
	joined: { en: 'Joined', guj: 'જોડાયા' },
	payingVia: { en: 'Paying via', guj: 'આના દ્વારા ચૂકવણી' },
	change: { en: 'Change', guj: 'બદલો' },
	openApp: { en: 'Open {app}', guj: '{app} ખોલો' },
	downloadQr: { en: 'Download QR', guj: 'QR ડાઉનલોડ કરો' },
	copyUpiId: { en: 'Copy UPI ID', guj: 'UPI ID કૉપિ કરો' },
	upiIdCopied: { en: 'UPI ID copied', guj: 'UPI ID કૉપિ થયું' },
	howToPayVia: { en: 'How to pay via {app}', guj: '{app} દ્વારા કેવી રીતે ચૂકવવું' },
	payStep1: {
		en: 'Set the amount, then download the QR',
		guj: 'રકમ સેટ કરો, પછી QR ડાઉનલોડ કરો'
	},
	payStep2: {
		en: 'Open PhonePe and tap the Scan icon at the bottom of the home screen. On the scan screen that opens, do NOT point your camera at anything — instead tap "Upload QR" near the bottom to choose the QR image from your gallery.',
		guj: 'PhonePe ખોલો અને હોમ સ્ક્રીનની નીચે આપેલા Scan આઇકન પર ટૅપ કરો. જે સ્કેન સ્ક્રીન ખૂલે તેમાં કેમેરાથી કંઈ સ્કેન ન કરો — તેના બદલે નીચે આપેલા "Upload QR" પર ટૅપ કરી ગેલેરીમાંથી QR ઇમેજ પસંદ કરો.'
	},
	payStep3: {
		en: 'From your gallery, select the QR code image you downloaded in step 1',
		guj: 'તમારી ગેલેરીમાંથી, સ્ટેપ 1માં ડાઉનલોડ કરેલી QR કોડ ઇમેજ પસંદ કરો'
	},
	payStep4: {
		en: 'Check the amount and tap Pay',
		guj: 'રકમ ચકાસો અને Pay પર ટૅપ કરો'
	},
	payStep5: {
		en: 'Come back and upload your payment screenshot',
		guj: 'પાછા આવો અને તમારો ચુકવણી સ્ક્રીનશોટ અપલોડ કરો'
	},
	orScanQr: {
		en: 'Or scan this QR with any UPI app',
		guj: 'અથવા આ QR ને કોઈપણ UPI એપથી સ્કેન કરો'
	},
	editAmountHint: {
		en: 'You can change the amount above — the QR updates automatically.',
		guj: 'તમે ઉપર રકમ બદલી શકો છો — QR આપમેળે અપડેટ થશે.'
	},
	invalidAppNotice: {
		en: "That app isn't recognized.",
		guj: 'તે એપ ઓળખાઈ નથી.'
	},
	member: { en: 'Member', guj: 'સભ્ય' },
	myPage: { en: '← My page', guj: '← મારું પેજ' },
	notAllowedToView: {
		en: 'Not allowed to view this member.',
		guj: 'આ સભ્યને જોવાની મંજૂરી નથી.'
	},
	status: { en: 'Status', guj: 'સ્થિતિ' },
	fatherHusband: { en: 'Father/Husband', guj: 'પિતા/પતિ' },
	mobile: { en: 'Mobile', guj: 'મોબાઇલ' },
	general: { en: 'General', guj: 'સામાન્ય' },
	address: { en: 'Address', guj: 'સરનામું' },
	save: { en: 'Save', guj: 'સાચવો' },
	cancel: { en: 'Cancel', guj: 'રદ કરો' },
	firstName: { en: 'First Name', guj: 'પ્રથમ નામ' },
	middleName: { en: 'Middle Name', guj: 'મધ્યમ નામ' },
	surname: { en: 'Surname', guj: 'અટક' },
	email: { en: 'Email', guj: 'ઇમેલ' },
	gender: { en: 'Gender', guj: 'લિંગ' },
	referenceMember1: { en: 'Reference Number 1', guj: 'સંદર્ભ નંબર 1' },
	referenceMember2: { en: 'Reference Number 2', guj: 'સંદર્ભ નંબર 2' },
	nativePlace: { en: 'Native Place', guj: 'મૂળ સ્થળ' },
	gotra: { en: 'Gotra', guj: 'ગોત્ર' },
	maritalStatus: { en: 'Marital Status', guj: 'વૈવાહિક સ્થિતિ' },
	addressLine1: { en: 'Address Line 1', guj: 'સરનામું લાઇન 1' },
	addressLine2: { en: 'Address Line 2', guj: 'સરનામું લાઇન 2' },
	areaName: { en: 'Area Name', guj: 'વિસ્તારનું નામ' },
	landmark: { en: 'Landmark', guj: 'લેન્ડમાર્ક' },
	city: { en: 'City', guj: 'શહેર' },
	pincode: { en: 'Pincode', guj: 'પિનકોડ' },
	state: { en: 'State', guj: 'રાજ્ય' },
	country: { en: 'Country', guj: 'દેશ' },
	updateSuccess: { en: 'Updated successfully.', guj: 'સફળતાપૂર્વક અપડેટ થયું.' },
	updateFailed: {
		en: 'Could not update. Please try again.',
		guj: 'અપડેટ કરી શકાયું નહીં. ફરી પ્રયાસ કરો.'
	},
	noAddressOnFile: { en: 'No address on file.', guj: 'કોઈ સરનામું નથી.' },
	nominees: { en: 'Nominees', guj: 'નોમિની' },
	noNominees: { en: 'No nominees on file.', guj: 'કોઈ નોમિની નથી.' },
	relation: { en: 'Relation', guj: 'સંબંધ' },
	relationNotSet: { en: 'Not set', guj: 'સેટ નથી' },
	setRelation: { en: 'Set relation', guj: 'સંબંધ સેટ કરો' },
	selectRelation: { en: 'Select relation', guj: 'સંબંધ પસંદ કરો' },
	relationFather: { en: 'Father', guj: 'પિતા' },
	relationMother: { en: 'Mother', guj: 'માતા' },
	relationSon: { en: 'Son', guj: 'પુત્ર' },
	relationDaughter: { en: 'Daughter', guj: 'પુત્રી' },
	relationWife: { en: 'Wife', guj: 'પત્ની' },
	relationHusband: { en: 'Husband', guj: 'પતિ' },
	relationBrother: { en: 'Brother', guj: 'ભાઈ' },
	relationSister: { en: 'Sister', guj: 'બહેન' },
	relationMotherInLaw: { en: 'Mother-in-law', guj: 'સાસુ' },
	relationSisterInLaw: { en: 'Sister-in-law', guj: 'નણંદ/ભાભી' },
	relationNephew: { en: 'Nephew', guj: 'ભાણિયો/ભત્રીજો' },
	noProfileData: { en: 'No profile data.', guj: 'કોઈ પ્રોફાઇલ ડેટા નથી.' },
	unsavedChangesConfirm: {
		en: 'You have unsaved changes. Leave without saving?',
		guj: 'તમારા ફેરફારો સાચવ્યા નથી. સાચવ્યા વિના જવું છે?'
	},
	viewOnlyNotice: {
		en: 'View-only. Payments and changes are handled by the admin.',
		guj: 'ફક્ત જોવા માટે. ચુકવણી અને ફેરફારો એડમિન દ્વારા સંભાળવામાં આવે છે.'
	},

	// Payments.svelte
	paymentSummary: { en: 'Payment Summary', guj: 'ચુકવણી સારાંશ' },
	total: { en: 'Total', guj: 'કુલ' },
	paid: { en: 'Paid', guj: 'ચૂકવેલ' },
	balance: { en: 'Balance', guj: 'બાકી' },
	bal: { en: 'Bal', guj: 'બાકી' },
	complete: { en: 'complete', guj: 'પૂર્ણ' },
	searchMembers: {
		en: 'Search members by name or mobile...',
		guj: 'નામ અથવા મોબાઇલ દ્વારા સભ્યો શોધો...'
	},
	paymentHistory: { en: 'Payment History', guj: 'ચુકવણી ઇતિહાસ' },
	allEntries: { en: 'All Entries', guj: 'બધી નોંધો' },
	payments: { en: 'Payments', guj: 'ચુકવણીઓ' },
	deadMembers: { en: 'Deceased Members', guj: 'નિધન પામેલા સભ્યો' },
	switchToCompact: { en: 'Switch to compact view', guj: 'કોમ્પેક્ટ વ્યુ પર સ્વિચ કરો' },
	switchToComfortable: { en: 'Switch to comfortable view', guj: 'આરામદાયક વ્યુ પર સ્વિચ કરો' },
	compact: { en: 'Compact', guj: 'કોમ્પેક્ટ' },
	comfortable: { en: 'Comfortable', guj: 'આરામદાયક' },
	downloadCsv: { en: 'Download CSV', guj: 'CSV ડાઉનલોડ કરો' },
	date: { en: 'Date', guj: 'તારીખ' },
	amount: { en: 'Amount', guj: 'રકમ' },
	remarks: { en: 'Remarks', guj: 'ટિપ્પણી' },
	paymentMode: { en: 'Payment Mode', guj: 'ચુકવણી પદ્ધતિ' },
	paymentType: { en: 'Payment Type', guj: 'ચુકવણી પ્રકાર' },
	dateOfDeath: { en: 'Date of Death', guj: 'મૃત્યુ તારીખ' },
	paymentDetails: { en: 'Payment Details', guj: 'ચુકવણી વિગતો' },
	referenceNumber: { en: 'Reference Number', guj: 'સંદર્ભ નંબર' },
	receiptNumber: { en: 'Receipt Number', guj: 'રસીદ નંબર' },
	description: { en: 'Description', guj: 'વર્ણન' },
	receipt: { en: 'Receipt', guj: 'રસીદ' },
	downloadReceipt: { en: 'Download Receipt', guj: 'રસીદ ડાઉનલોડ કરો' },
	generatingReceipt: { en: 'Generating...', guj: 'બનાવી રહ્યા છીએ...' },
	edit: { en: 'Edit', guj: 'સંપાદિત કરો' },

	// /me/payments/v2 (PaymentDonut.svelte, PaymentYearlyBars.svelte)
	yearlyChartTitle: {
		en: 'Yearly payments vs. contributions',
		guj: 'વર્ષવાર ચુકવણી અને ફાળો'
	},
	contributionLegend: {
		en: 'Contribution (deceased member)',
		guj: 'ફાળો (નિધન પામેલ સભ્ય)'
	},
	noPaymentHistoryYet: { en: 'No payment history yet.', guj: 'હજુ સુધી કોઈ ચુકવણી ઇતિહાસ નથી.' },
	paidInYear: { en: 'Paid in {year}', guj: '{year} માં ચૂકવેલ' },
	noPayments: { en: 'No payments.', guj: 'કોઈ ચુકવણી નથી.' },
	contributionAmountInYear: {
		en: 'Contribution amount in {year}',
		guj: '{year} માં ફાળાની રકમ'
	},
	noContributionsThisYear: { en: 'No contributions this year.', guj: 'આ વર્ષે કોઈ ફાળો નથી.' },
	hideCharts: { en: 'Hide charts', guj: 'ચાર્ટ છુપાવો' },
	showCharts: { en: 'Show charts', guj: 'ચાર્ટ બતાવો' },

	// login page
	memberLogin: { en: 'Member login', guj: 'સભ્ય લૉગિન' },
	welcomeBack: { en: 'Welcome back,', guj: 'ફરી સ્વાગત છે,' },
	firstLoginFor: { en: 'First login for', guj: 'પ્રથમ લૉગિન' },
	verifyDobAndSetPin: {
		en: 'Verify your date of birth and set a PIN.',
		guj: 'તમારી જન્મ તારીખ ચકાસો અને PIN સેટ કરો.'
	},
	pinSetByAdminNotice: {
		en: 'Your PIN was set by the admin. Please choose your own.',
		guj: 'તમારો PIN એડમિન દ્વારા સેટ કરવામાં આવ્યો હતો. કૃપા કરી તમારો પોતાનો પસંદ કરો.'
	},
	attemptsLeft: { en: 'attempt(s) left.', guj: 'પ્રયાસ(ો) બાકી છે.' },
	memberId: { en: 'Member ID', guj: 'સભ્ય ID' },
	errEnterIdFirst: { en: 'Please enter your ID.', guj: 'કૃપા કરી તમારું ID દાખલ કરો.' },
	fourDigitPin: { en: '4-digit PIN', guj: '4-અંકનો PIN' },
	continueLabel: { en: 'Continue', guj: 'આગળ વધો' },
	checking: { en: 'Checking…', guj: 'ચકાસી રહ્યા છીએ…' },
	logIn: { en: 'Log in', guj: 'લૉગ ઇન' },
	loggingIn: { en: 'Logging in…', guj: 'લૉગ ઇન થઈ રહ્યું છે…' },
	dateOfBirth: { en: 'Date of birth', guj: 'જન્મ તારીખ' },
	newFourDigitPin: { en: 'New 4-digit PIN', guj: 'નવો 4-અંકનો PIN' },
	confirmPin: { en: 'Confirm PIN', guj: 'નવા PIN ની પુષ્ટિ કરો' },
	setPinAndLogIn: { en: 'Set PIN & log in', guj: 'PIN સેટ કરો અને લૉગ ઇન કરો' },
	saving: { en: 'Saving…', guj: 'સાચવી રહ્યા છીએ…' },
	temporaryPin: { en: 'Temporary PIN', guj: 'એડમિન દ્વારા આપેલ પિન નાખો' },
	updatePin: { en: 'Update PIN', guj: 'PIN અપડેટ કરો' },
	updating: { en: 'Updating…', guj: 'અપડેટ થઈ રહ્યું છે…' },
	accountNotSelfActivated: {
		en: "isn't set up for self-activation.",
		guj: 'સ્વ-સક્રિયકરણ માટે સેટ નથી.'
	},
	askAdminForTempPin: {
		en: 'Please ask the admin for a temporary PIN, then come back to log in.',
		guj: 'કૃપા કરી કામચલાઉ PIN માટે એડમિનને પૂછો, પછી લૉગ ઇન કરવા પાછા આવો.'
	},
	accountLabel: { en: 'Account', guj: 'ખાતું' },
	isLocked: { en: 'is locked.', guj: 'લૉક છે.' },
	tooManyAttemptsNotice: {
		en: 'Too many incorrect attempts. Please contact the admin to unlock it.',
		guj: 'ઘણા ખોટા પ્રયાસો. તેને અનલૉક કરવા કૃપા કરી એડમિનનો સંપર્ક કરો.'
	},
	isInactive: { en: 'is inactive.', guj: 'નિષ્ક્રિય છે.' },
	membershipInactiveNotice: {
		en: 'This membership is no longer active. Please contact the admin.',
		guj: 'આ સભ્યપદ હવે સક્રિય નથી. કૃપા કરી એડમિનનો સંપર્ક કરો.'
	},
	needHelp: { en: 'Need help?', guj: 'મદદ જોઈએ છે?' },
	contactSupport: { en: 'Contact Support', guj: 'સપોર્ટનો સંપર્ક કરો' },
	loginToAdminPortal: { en: 'Login to admin portal', guj: 'એડમિન પોર્ટલમાં લૉગિન કરો' },
	errSomethingWrong: { en: 'Something went wrong.', guj: 'કંઈક ખોટું થયું.' },
	errLoginFailed: { en: 'Login failed.', guj: 'લૉગિન નિષ્ફળ થયું.' },
	errCouldNotSetPin: { en: 'Could not set PIN.', guj: 'PIN સેટ કરી શકાયો નહીં.' },
	errPinsMismatch: {
		en: 'New PIN and Confirm PIN should be the same.',
		guj: 'નવો PIN અને પુષ્ટિ કરેલ PIN સરખા હોવા જોઈએ.'
	},
	errCouldNotUpdatePin: { en: 'Could not update PIN.', guj: 'PIN અપડેટ કરી શકાયો નહીં.' },

	// OTP login / set PIN
	loginWithOtp: { en: 'Log in with OTP', guj: 'OTP થી લૉગ ઇન કરો' },
	forgotPinContactAdmin: {
		en: 'Forgot PIN? Contact admin.',
		guj: 'PIN ભૂલી ગયા? એડમિનનો સંપર્ક કરો.'
	},
	enterCodeFor: { en: 'Enter the code emailed for', guj: 'ઇમેલ પર મોકલેલ કોડ દાખલ કરો:' },
	sixDigitCode: { en: '6-digit code', guj: '6-અંકનો કોડ' },
	otpSentNotice: {
		en: 'Check your inbox and spam folder. The code expires in 10 minutes. If you request again, use the latest email.',
		guj: 'તમારું ઇનબોક્સ અને સ્પામ ફોલ્ડર તપાસો. કોડ 10 મિનિટમાં સમાપ્ત થશે. ફરી વિનંતી કરો તો નવીનતમ ઇમેઇલનો ઉપયોગ કરો.'
	},
	resendCode: { en: 'Resend code', guj: 'કોડ ફરી મોકલો' },
	resendCodeInSeconds: {
		en: 'Resend code in {seconds}s',
		guj: '{seconds} સેકન્ડમાં કોડ ફરી મોકલો'
	},
	usePinInstead: { en: 'Use PIN instead', guj: 'તેના બદલે PIN વાપરો' },
	errCodeSixDigits: { en: 'Code must be 6 digits.', guj: 'કોડ 6 અંકનો હોવો જોઈએ.' },
	setPin: { en: 'Set PIN', guj: 'PIN સેટ કરો' },
	pinSet: { en: 'PIN set.', guj: 'PIN સેટ થઈ ગયો.' },
	errPinFourDigits: { en: 'PIN must be 4 digits.', guj: 'PIN 4 અંકનો હોવો જોઈએ.' },
	sending: { en: 'Sending…', guj: 'મોકલી રહ્યા છીએ…' },
	resendInSeconds: { en: 'Resend in {seconds}s', guj: '{seconds} સેકન્ડમાં ફરી મોકલો' },
	resetLinkInvalid: {
		en: 'This link is invalid or has expired.',
		guj: 'આ લિંક અમાન્ય છે અથવા સમાપ્ત થઈ ગઈ છે.'
	},

	// email verification
	emailVerified: { en: 'Verified', guj: 'ચકાસાયેલ' },
	emailNotVerified: { en: 'Not verified', guj: 'ચકાસાયેલ નથી' },
	verifyEmail: { en: 'Verify email', guj: 'ઇમેલ ચકાસો' },
	verifyLinkSentNotice: {
		en: 'Check your inbox and spam folder. The link expires in 24 hours. If you request again, use the latest email. Once verified, refresh this page.',
		guj: 'તમારું ઇનબોક્સ અને સ્પામ ફોલ્ડર તપાસો. લિંક 24 કલાકમાં સમાપ્ત થશે. ફરી વિનંતી કરો તો નવીનતમ ઇમેઇલનો ઉપયોગ કરો. ચકાસણી પછી આ પેજ રિફ્રેશ કરો.'
	},
	verifyingEmail: { en: 'Verifying…', guj: 'ચકાસી રહ્યા છીએ…' },
	emailVerifiedNotice: {
		en: 'Your email is verified. You can now log in with a code.',
		guj: 'તમારો ઇમેલ ચકાસાઈ ગયો છે. હવે તમે કોડથી લૉગ ઇન કરી શકો છો.'
	},
	emailChangeContactAdmin: {
		en: 'To change it, contact admin.',
		guj: 'તેને બદલવા માટે એડમિનનો સંપર્ક કરો.'
	},
	loginPin: { en: 'Login PIN', guj: 'લૉગિન PIN' },
	otpSessionSetPinNotice: {
		en: 'You logged in with a code. Set a PIN for quicker login.',
		guj: 'તમે કોડથી લૉગ ઇન કર્યું છે. ઝડપી લૉગિન માટે PIN સેટ કરો.'
	},
	goToProfile: { en: 'Go to profile', guj: 'પ્રોફાઇલ પર જાઓ' },
	emailNotVerifiedTitle: { en: 'Your email is not verified', guj: 'તમારો ઇમેલ ચકાસાયેલ નથી' },
	emailNotVerifiedNotice: {
		en: 'Verify your email to enable OTP login, PIN reset and payment receipts.',
		guj: 'OTP લૉગિન, PIN રીસેટ અને ચુકવણીની રસીદ મેળવવા માટે તમારો ઇમેલ ચકાસો.'
	},
	later: { en: 'Later', guj: 'પછી' },
	enterYourEmail: { en: 'Enter your email', guj: 'તમારો ઇમેલ દાખલ કરો' },
	errEnterRealEmail: {
		en: 'Please enter your real email.',
		guj: 'કૃપા કરી તમારો સાચો ઇમેલ દાખલ કરો.'
	},

	// other-schemes page
	knowOtherSchemes: { en: 'Know about our other schemes', guj: 'અમારી અન્ય યોજનાઓ' },
	annapurnaSchemeParagraph1: {
		en: 'Twice a year, we conduct an Anaj Sahay program aimed at providing essential food supplies to around 55 economically needy families. These families often struggle to meet their basic needs, and we offer them some relief without compromising their dignity. We understand the importance of maintaining the self-respect of those we assist, so we ensure that the distribution is conducted discreetly and respectfully. No public announcements or advertisements are made about this program; instead, we work quietly behind the scenes to ensure that the families receive the support they need in a manner that preserves their privacy.',
		guj: 'વર્ષમાં બે વાર, અમે આશરે 55 આર્થિક રીતે જરૂરિયાતમંદ પરિવારોને આવશ્યક અનાજ સહાય પૂરી પાડવા માટે "અનાજ સહાય" કાર્યક્રમનું આયોજન કરીએ છીએ. આ પરિવારો ઘણીવાર તેમની મૂળભૂત જરૂરિયાતો પૂરી કરવા માટે સંઘર્ષ કરે છે, અને અમે તેમના ગૌરવ સાથે સમાધાન કર્યા વિના તેમને થોડી રાહત આપીએ છીએ. અમે જેમને સહાય કરીએ છીએ તેમના આત્મસન્માન જાળવવાનું મહત્વ સમજીએ છીએ, તેથી અમે ખાતરી કરીએ છીએ કે વિતરણ સમજદારીપૂર્વક અને આદરપૂર્વક કરવામાં આવે. આ કાર્યક્રમ વિશે કોઈ જાહેરાતો કરવામાં આવતી નથી; તેના બદલે, અમે પડદા પાછળ શાંતિથી કામ કરીએ છીએ જેથી પરિવારોને જરૂરી સહાય મળી રહે તેની ખાતરી કરી શકાય - અને તેમની ગોપનીયતા જળવાઈ રહે.'
	},
	annapurnaSchemeParagraph2: {
		en: 'The Anaj Sahay packages typically include staple food items such as rice, wheat, lentils, and cooking oil, which are crucial for daily sustenance. By providing these essentials, we aim to alleviate the immediate financial burden on these families, allowing them to focus on other aspects of their lives without the added stress of securing food. The distribution process is handled with care and sensitivity, ensuring that the families feel supported and valued.',
		guj: 'અનાજ સહાયમાં સામાન્ય રીતે ચોખા, ઘઉં, દાળ, ગોળ, ચા, ખાંડ, ઘી અને રસોઈ તેલ જેવી મુખ્ય ખાદ્ય ચીજોનો સમાવેશ થાય છે, જે રોજિંદા જીવન માટે મહત્વપૂર્ણ છે. આ ઉપરાંત ઘરખર્ચ માટે ₹૨,૦૦૦/- રોકડ પણ આપવામાં આવે છે. આ આવશ્યક ચીજવસ્તુઓ પૂરી પાડીને, અમે આ પરિવારો પર તાત્કાલિક નાણાકીય બોજ ઘટાડવાનો હેતુ રાખીએ છીએ, જેથી તેઓ ખોરાક સુરક્ષિત કરવાના વધારાના તણાવ વિના તેમના જીવનના અન્ય પાસાઓ પર ધ્યાન કેન્દ્રિત કરી શકે. વિતરણ પ્રક્રિયા કાળજી અને સંવેદનશીલતા સાથે હાથ ધરવામાં આવે છે, ખાતરી કરે છે કે પરિવારો ટેકો અને મૂલ્યવાન અનુભવે છે.'
	},
	contributeUseBankDetails: {
		en: 'To contribute in this scheme, use below bank details',
		guj: 'આ યોજનામાં યોગદાન આપવા માટે, નીચેની બેંક વિગતોનો ઉપયોગ કરો'
	},
	shikshanSchemeParagraph: {
		en: 'Under this scheme, we provide scholarships and interest-free loans to students who require additional financial support. These loans are intended to cover educational expenses that are not fully met by scholarships or other sources of funding. The application process for these loans ensures that assistance is provided to those who truly need it.',
		guj: 'આ યોજના હેઠળ, અમે એવા વિદ્યાર્થીઓને શિષ્યવૃત્તિ અને વ્યાજમુક્ત લોન પ્રદાન કરીએ છીએ જેમને વધારાની નાણાકીય સહાયની જરૂર હોય છે. આ લોનનો હેતુ એવા શૈક્ષણિક ખર્ચાઓને આવરી લેવાનો છે જે શિષ્યવૃત્તિ અથવા ભંડોળના અન્ય સ્ત્રોતો દ્વારા સંપૂર્ણપણે પૂર્ણ થતા નથી. આ લોન માટેની અરજી પ્રક્રિયા ખાતરી કરે છે કે જેમને ખરેખર તેની જરૂર હોય તેમને સહાય પૂરી પાડવામાં આવે. આ યોજનામાં યોગદાન આપવા માટે, નીચેની બેંક વિગતોનો ઉપયોગ કરો.'
	},
	bankLabel: { en: 'Bank', guj: 'બેંક' },
	bankNameBoi: { en: 'Bank Of India', guj: 'બેંક ઓફ ઇન્ડિયા' },
	accountNumberLabel: { en: 'Account number', guj: 'ખાતા નંબર' },
	ifscCodeLabel: { en: 'IFSC code', guj: 'IFSC કોડ' },
	copy: { en: 'Copy', guj: 'કૉપિ કરો' },
	copied: { en: 'Copied!', guj: 'કૉપિ થયું!' },
	installApp: { en: 'Install App', guj: 'એપ ઇન્સ્ટોલ કરો' },
	installAndroidTitle: {
		en: 'Install the MSY app on your phone',
		guj: 'તમારા ફોનમાં MSY એપ ઇન્સ્ટોલ કરો'
	},
	installAndroidHint: {
		en: 'Open it in one tap from your home screen — no Play Store needed.',
		guj: 'હોમ સ્ક્રીન પરથી એક ટૅપમાં ખોલો — Play Store ની જરૂર નથી.'
	},
	installAndroidStep1: {
		en: 'Tap the ⋮ menu at the top-right of Chrome',
		guj: 'Chrome માં ઉપર જમણી બાજુ ⋮ મેનુ પર ટૅપ કરો'
	},
	installAndroidStep2: {
		en: 'Tap "Install app" or "Add to Home screen"',
		guj: '"Install app" અથવા "Add to Home screen" પર ટૅપ કરો'
	},
	installAndroidStep3: { en: 'Tap "Install" to confirm', guj: 'ખાતરી કરવા "Install" પર ટૅપ કરો' },
	installIosTitle: {
		en: 'Install the MSY app on your iPhone',
		guj: 'તમારા iPhone માં MSY એપ ઇન્સ્ટોલ કરો'
	},
	installIosHint: {
		en: 'Open it in one tap from your home screen — no App Store needed.',
		guj: 'હોમ સ્ક્રીન પરથી એક ટૅપમાં ખોલો — App Store ની જરૂર નથી.'
	},
	installIosStep1: {
		en: 'In Safari, tap the Share button at the bottom',
		guj: 'Safari માં નીચે આપેલા Share બટન પર ટૅપ કરો'
	},
	installIosStep2: {
		en: 'Scroll down and tap "Add to Home Screen"',
		guj: 'નીચે સ્ક્રોલ કરી "Add to Home Screen" પર ટૅપ કરો'
	},
	installIosStep3: { en: 'Tap "Add" at the top-right', guj: 'ઉપર જમણી બાજુ "Add" પર ટૅપ કરો' },

	// Membership registration
	regTitle: { en: 'Membership registration', guj: 'સભ્યપદ નોંધણી' },
	regStepOf: { en: 'Step {step} of 3', guj: 'પગલું {step} / 3' },
	regInvalidLink: { en: 'This invitation link is not valid.', guj: 'આ આમંત્રણ લિંક માન્ય નથી.' },
	regInvalidLinkHint: {
		en: 'Ask the member who shared it with you for a new link.',
		guj: 'જે સભ્યએ તમને લિંક મોકલી હતી તેમની પાસેથી નવી લિંક માંગો.'
	},
	regLinkClosed: { en: 'This link is no longer valid.', guj: 'આ લિંક હવે માન્ય નથી.' },
	regLinkClosedHint: {
		en: 'Open the link in the newest email we sent you.',
		guj: 'અમે મોકલેલા સૌથી નવા ઇમેઇલમાંની લિંક ખોલો.'
	},
	regInvalidDob: { en: 'Enter a valid date of birth.', guj: 'માન્ય જન્મ તારીખ દાખલ કરો.' },
	regAgeTooLow: {
		en: 'Members must be at least {age} years old.',
		guj: 'સભ્યની ઉંમર ઓછામાં ઓછી {age} વર્ષ હોવી જોઈએ.'
	},
	regAgeTooHigh: {
		en: 'Members must be under {age} years old.',
		guj: 'સભ્યની ઉંમર {age} વર્ષથી ઓછી હોવી જોઈએ.'
	},
	regFeeForAge: {
		en: 'Age {age} — one-time fee {amount}',
		guj: 'ઉંમર {age} — એક વખતની ફી {amount}'
	},
	regEntryFee: { en: 'Entry fee', guj: 'પ્રવેશ ફી' },
	regDeposit: { en: 'Deposit', guj: 'ડિપોઝિટ' },
	regCorpusFund: { en: 'Corpus fund', guj: 'કોર્પસ ફંડ' },
	regEmailCodeHint: {
		en: 'We will email a code here to confirm it is yours.',
		guj: 'આ ઇમેઇલ તમારું છે તેની ખાતરી માટે અમે અહીં કોડ મોકલીશું.'
	},
	regVerifyEmail: { en: 'Verify email', guj: 'ઇમેઇલ ચકાસો' },
	regCodeSentTo: {
		en: 'We sent a 6-digit code to {email}.',
		guj: 'અમે {email} પર 6 અંકનો કોડ મોકલ્યો છે.'
	},
	regNewCodeSentTo: {
		en: 'We sent a new code to {email}.',
		guj: 'અમે {email} પર નવો કોડ મોકલ્યો છે.'
	},
	regEnterCodeSentTo: { en: 'Enter the code emailed to', guj: 'આ ઇમેઇલ પર મોકલેલો કોડ દાખલ કરો:' },
	regConfirmCode: { en: 'Confirm', guj: 'ખાતરી કરો' },
	regAttemptsLeft: { en: '{left} attempts left.', guj: '{left} પ્રયાસ બાકી.' },
	regWrongEmail: { en: 'Wrong email? Change it', guj: 'ખોટું ઇમેઇલ? બદલો' },
	regEnterCorrectEmail: {
		en: 'Enter the correct email. We will send a new code and link there.',
		guj: 'સાચું ઇમેઇલ દાખલ કરો. અમે ત્યાં નવો કોડ અને લિંક મોકલીશું.'
	},
	regSendCode: { en: 'Send code', guj: 'કોડ મોકલો' },
	regBack: { en: 'Back', guj: 'પાછા' },
	regResumeNotice: {
		en: 'The same email has a link to continue on another phone or computer.',
		guj: 'એ જ ઇમેઇલમાં બીજા ફોન કે કમ્પ્યુટર પર આગળ વધવાની લિંક પણ છે.'
	},
	regEmailConfirmed: { en: 'Email confirmed', guj: 'ઇમેઇલ ચકાસાઈ ગયું' },
	regSaving: { en: 'Saving…', guj: 'સાચવી રહ્યા છીએ…' },
	regSaved: { en: 'Saved', guj: 'સાચવ્યું' },
	regYourDetails: { en: 'Your details', guj: 'તમારી વિગતો' },
	regFamilyDetails: { en: 'Family details', guj: 'કુટુંબની વિગતો' },
	regDocuments: { en: 'Documents', guj: 'દસ્તાવેજો' },
	regPhotoHint: {
		en: 'Make sure the text is readable in the photo.',
		guj: 'ફોટામાં લખાણ સ્પષ્ટ વંચાય તેની ખાતરી કરો.'
	},
	regIdDocType: { en: 'Document type', guj: 'દસ્તાવેજનો પ્રકાર' },
	regIdDocument: { en: 'ID document', guj: 'ઓળખ દસ્તાવેજ' },
	regYourPhoto: { en: 'Your photo', guj: 'તમારો ફોટો' },
	regPhoto: { en: 'Photo', guj: 'ફોટો' },
	regUploadDocument: { en: 'Upload document', guj: 'દસ્તાવેજ અપલોડ કરો' },
	regChangeDocument: { en: 'Change document', guj: 'દસ્તાવેજ બદલો' },
	regChooseDocTypeFirst: {
		en: 'Choose the document type first.',
		guj: 'પહેલાં દસ્તાવેજનો પ્રકાર પસંદ કરો.'
	},
	regReuploadForType: {
		en: 'Upload again for the new document type.',
		guj: 'નવા દસ્તાવેજ પ્રકાર માટે ફરી અપલોડ કરો.'
	},
	regNomineeN: { en: 'Nominee {n}', guj: 'નોમિની {n}' },
	regAddSecondNominee: { en: 'Add second nominee', guj: 'બીજા નોમિની ઉમેરો' },
	regRemove: { en: 'Remove', guj: 'દૂર કરો' },
	regFitnessCertificate: { en: 'Fitness certificate', guj: 'ફિટનેસ પ્રમાણપત્ર' },
	regFitnessHint: {
		en: 'Applicants aged 51 or older must add a fitness certificate from a registered doctor (MBBS or higher).',
		guj: '51 કે તેથી વધુ ઉંમરના અરજદારે માન્ય ડૉક્ટર (MBBS કે ઉપર) નું ફિટનેસ પ્રમાણપત્ર ઉમેરવું જરૂરી છે.'
	},
	regFitnessWarning: {
		en: 'From age 51 a fitness certificate from a registered doctor is needed. Keep it ready — you will add a photo of it in the next step.',
		guj: '51 વર્ષ કે તેથી વધુ ઉંમર માટે માન્ય ડૉક્ટરનું ફિટનેસ પ્રમાણપત્ર જરૂરી છે. તૈયાર રાખો — આગળના પગલામાં તેનો ફોટો ઉમેરવાનો રહેશે.'
	},
	regUploadPhoto: { en: 'Upload photo', guj: 'ફોટો અપલોડ કરો' },
	regChangePhoto: { en: 'Change photo', guj: 'ફોટો બદલો' },
	regUploaded: { en: 'Uploaded', guj: 'અપલોડ થયું' },
	regUploading: { en: 'Uploading…', guj: 'અપલોડ થઈ રહ્યું છે…' },
	regErrUploadFailed: {
		en: 'Could not upload the photo. Please try again.',
		guj: 'ફોટો અપલોડ થયો નહીં. ફરી પ્રયાસ કરો.'
	},
	regErrFileTooLarge: { en: 'The file must be under 5 MB.', guj: 'ફાઇલ 5 MB થી નાની હોવી જોઈએ.' },
	regErrPhotoType: {
		en: 'Photo must be a JPG or PNG image.',
		guj: 'ફોટો JPG અથવા PNG હોવો જોઈએ.'
	},
	regErrDocType: {
		en: 'Only JPG, PNG and PDF files are allowed.',
		guj: 'ફક્ત JPG, PNG અને PDF ફાઇલો માન્ય છે.'
	},
	regPhotoFileHint: { en: 'JPG or PNG, max 5 MB', guj: 'JPG અથવા PNG, મહત્તમ 5 MB' },
	regDocFileHint: { en: 'JPG, PNG or PDF, max 5 MB', guj: 'JPG, PNG અથવા PDF, મહત્તમ 5 MB' },
	regErrMobile: { en: 'Enter a 10-digit mobile number.', guj: '10 અંકનો મોબાઇલ નંબર દાખલ કરો.' },
	regErrPincode: { en: 'Enter a 6-digit pincode.', guj: '6 અંકનો પિનકોડ દાખલ કરો.' },
	regErrFutureDob: {
		en: 'Date of birth cannot be in the future.',
		guj: 'જન્મ તારીખ ભવિષ્યની ન હોઈ શકે.'
	},
	regStillMissing: { en: 'Still missing:', guj: 'હજુ બાકી:' },
	regContinue: { en: 'Continue', guj: 'આગળ વધો' },
	regFillEverything: {
		en: 'Fill every required field and add every photo to continue.',
		guj: 'આગળ વધવા દરેક જરૂરી વિગત ભરો અને બધા ફોટા ઉમેરો.'
	},
	regReviewTitle: { en: 'Check your details', guj: 'તમારી વિગતો તપાસો' },
	regReviewHint: {
		en: 'Go back to the form if anything is wrong.',
		guj: 'કંઈ ખોટું હોય તો ફોર્મ પર પાછા જાઓ.'
	},
	regName: { en: 'Name', guj: 'નામ' },
	regPayAmount: { en: 'Pay {amount}', guj: '{amount} ચૂકવો' },
	regTermsTitle: { en: 'Terms and conditions', guj: 'નિયમો અને શરતો' },
	regTermsAccept: {
		en: 'I have read and accept the terms and conditions',
		guj: 'મેં નિયમો અને શરતો વાંચી છે અને સ્વીકારું છું'
	},
	regTermsNone: {
		en: 'Registration cannot be completed right now because the terms have not been published. Please try again later.',
		guj: 'નિયમો હજુ પ્રકાશિત થયા નથી, તેથી હાલ નોંધણી પૂર્ણ થઈ શકતી નથી. કૃપા કરી થોડી વાર પછી પ્રયાસ કરો.'
	},
	regTermsLoadFailed: { en: 'Could not load the terms.', guj: 'નિયમો લોડ થઈ શક્યા નહીં.' },
	regTryAgain: { en: 'Try again', guj: 'ફરી પ્રયાસ કરો' },
	regRetryPayment: { en: 'Retry payment', guj: 'ફરી ચુકવણી કરો' },
	regBackToForm: { en: 'Back to the form', guj: 'ફોર્મ પર પાછા' },
	regPaymentCancelled: {
		en: 'Payment cancelled. Your details are saved — pay whenever you are ready.',
		guj: 'ચુકવણી રદ થઈ. તમારી વિગતો સાચવેલી છે — તૈયાર હો ત્યારે ચુકવણી કરો.'
	},
	regSubmittedTitle: { en: 'Application submitted', guj: 'અરજી મોકલાઈ ગઈ' },
	regApprovedTitle: { en: 'Application approved', guj: 'અરજી મંજૂર થઈ' },
	regRejectedTitle: { en: 'Application closed', guj: 'અરજી બંધ થઈ' },
	regDoneSubmitted: {
		en: "Your application is being reviewed. We'll email your member ID once an admin approves it.",
		guj: 'તમારી અરજીની સમીક્ષા થઈ રહી છે. એડમિન મંજૂરી આપશે એટલે અમે તમારો સભ્ય ID ઇમેઇલ કરીશું.'
	},
	regDoneProcessing: {
		en: 'Payment received and is being confirmed. No need to pay again.',
		guj: 'ચુકવણી મળી ગઈ છે અને તેની ખાતરી થઈ રહી છે. ફરી ચુકવણી કરવાની જરૂર નથી.'
	},
	regDoneNeedsReview: {
		en: "Payment received, but the amount doesn't match. An admin will check it.",
		guj: 'ચુકવણી મળી ગઈ છે, પણ રકમ મેળ ખાતી નથી. એડમિન તેની તપાસ કરશે.'
	},
	regDoneApproved: {
		en: 'You are now a member. Your member ID was sent to your email.',
		guj: 'તમે હવે સભ્ય છો. તમારો સભ્ય ID તમારા ઇમેઇલ પર મોકલવામાં આવ્યો છે.'
	},
	regDoneRejected: {
		en: 'This application was not approved. The reason was sent to your email.',
		guj: 'આ અરજી મંજૂર થઈ નથી. કારણ તમારા ઇમેઇલ પર મોકલવામાં આવ્યું છે.'
	},

	// Invite link
	inviteTitle: { en: 'Invite a member', guj: 'સભ્યને આમંત્રણ આપો' },
	inviteHint: {
		en: 'Share your link with someone who wants to join MSY.',
		guj: 'MSY માં જોડાવા ઇચ્છતી વ્યક્તિ સાથે તમારી લિંક શેર કરો.'
	},
	inviteGetLink: { en: 'Get my invite link', guj: 'મારી આમંત્રણ લિંક મેળવો' },
	inviteShareWhatsApp: { en: 'Share on WhatsApp', guj: 'WhatsApp પર શેર કરો' },
	inviteLinkNote: {
		en: 'Your personal link. It never changes and anyone can use it.',
		guj: 'તમારી પોતાની લિંક. તે ક્યારેય બદલાતી નથી અને કોઈ પણ તેનો ઉપયોગ કરી શકે છે.'
	},
	inviteWhatsAppMessage: {
		en: 'Join Mrutyu Sahay Yojana. Fill the membership form here: {link}',
		guj: 'મૃત્યુ સહાય યોજનામાં જોડાઓ. સભ્યપદ ફોર્મ અહીં ભરો: {link}'
	},
	frTabTitle: { en: 'Registration Form', guj: 'નોંધણી ફોર્મ' },
	frRegisterNow: { en: 'Register Now', guj: 'નોંધણી કરો' },
	frStepAbout: { en: 'About you', guj: 'તમારી માહિતી' },
	frStepContact: { en: 'How can we contact you?', guj: 'અમે તમારો સંપર્ક કેવી રીતે કરીએ?' },
	frStepRoots: { en: 'Address & family roots', guj: 'સરનામું અને મૂળ' },
	frProfession: { en: 'Profession', guj: 'વ્યવસાય' },
	frLastName: { en: 'Last Name', guj: 'અટક' },
	frDay: { en: 'Day', guj: 'દિવસ' },
	frMonth: { en: 'Month', guj: 'મહિનો' },
	frYear: { en: 'Year', guj: 'વર્ષ' },
	frMobile: { en: 'Mobile number', guj: 'મોબાઇલ નંબર' },
	frWhatsappSameQ: {
		en: 'Is WhatsApp on this same number?',
		guj: 'શું આ જ નંબર પર WhatsApp છે?'
	},
	frWhatsappDifferent: { en: 'No, different number', guj: 'ના, અલગ નંબર' },
	frWhatsapp: { en: 'WhatsApp number', guj: 'WhatsApp નંબર' },
	frEmail: { en: 'Email', guj: 'ઇમેલ' },
	frPassOnWhatsapp: {
		en: 'Your Entry Pass will be sent to this WhatsApp number. Please enter a correct number that has WhatsApp.',
		guj: 'તમારો પ્રવેશ પાસ આ WhatsApp નંબર પર મોકલવામાં આવશે. કૃપા કરી WhatsApp ચાલુ હોય તેવો સાચો નંબર લખો.'
	},
	frEmailOptional: { en: 'Email (optional)', guj: 'ઇમેલ (વૈકલ્પિક)' },
	frAddress: { en: 'Home address', guj: 'ઘરનું સરનામું' },
	frAddressHint: { en: 'House no., society, area', guj: 'ઘર નં., સોસાયટી, વિસ્તાર' },
	frCity: { en: 'City', guj: 'શહેર' },
	frPincode: { en: 'Pincode', guj: 'પિનકોડ' },
	frErrOneWord: {
		en: 'Only one word. No spaces, numbers or symbols.',
		guj: 'ફક્ત એક શબ્દ લખો. જગ્યા, આંકડા કે ચિહ્ન નહીં.'
	},
	frErrPincode: { en: 'Enter a 6-digit pincode', guj: '6 અંકનો પિનકોડ લખો' },
	frFee: { en: 'Fee', guj: 'ફી' },
	frTotal: { en: 'Total', guj: 'કુલ' },
	frNeedsReview: {
		en: 'Payment received, but the amount does not match. We will check it and contact you.',
		guj: 'ચુકવણી મળી છે, પણ રકમ મેળ ખાતી નથી. અમે તપાસ કરીને તમારો સંપર્ક કરીશું.'
	},
	frLoadOptionsFailed: {
		en: 'Could not load the form. Please refresh the page.',
		guj: 'ફોર્મ લોડ થઈ શક્યું નથી. કૃપા કરી પેજ રિફ્રેશ કરો.'
	},
	frViewPass: { en: 'View entry pass', guj: 'પ્રવેશ પાસ જુઓ' },
	epTitle: { en: 'Entry pass', guj: 'પ્રવેશ પાસ' },
	epShowQr: {
		en: 'Show this QR at the entrance on the day of the event.',
		guj: 'કાર્યક્રમના દિવસે પ્રવેશદ્વાર પર આ QR બતાવો.'
	},
	epSuccessTitle: { en: 'Registration Successful', guj: 'નોંધણી સફળ થઈ' },
	epWhatsappNote: {
		en: 'You will receive your Entry Pass on your WhatsApp {number}.',
		guj: 'તમને તમારો પ્રવેશ પાસ તમારા WhatsApp {number} પર મળશે.'
	},
	epConfirming: {
		en: 'Confirming your payment…',
		guj: 'તમારી ચુકવણીની ખાતરી થઈ રહી છે…'
	},
	epSavePass: { en: 'Save pass to phone', guj: 'પાસ ફોનમાં સાચવો' },
	epScreenshotHint: {
		en: 'Also take a screenshot of this page.',
		guj: 'આ પેજનો સ્ક્રીનશોટ પણ લઈ લો.'
	},
	epNotPaid: {
		en: 'Payment for this form is not complete yet.',
		guj: 'આ ફોર્મની ચુકવણી હજુ પૂરી થઈ નથી.'
	},
	epNotFound: { en: 'This pass link is not valid.', guj: 'આ પાસ લિંક માન્ય નથી.' },
	epEntered: { en: 'Entered', guj: 'પ્રવેશ થયો' },
	frVatan: { en: 'Native Place (Vatan)', guj: 'વતન' },
	frVatanHint: { en: 'Village or town name', guj: 'ગામ અથવા શહેરનું નામ' },
	frSelect: { en: 'Select', guj: 'પસંદ કરો' },
	frNext: { en: 'Next', guj: 'આગળ' },
	frBack: { en: 'Back', guj: 'પાછળ' },
	frMembers: { en: 'Members', guj: 'સભ્યો' },
	frYouTag: { en: 'You', guj: 'તમે' },
	frAddMember: { en: 'Add member', guj: 'સભ્ય ઉમેરો' },
	frNewMember: { en: 'New member', guj: 'નવા સભ્ય' },
	frEditMember: { en: 'Edit member', guj: 'સભ્યની માહિતી બદલો' },
	frRelationWith: { en: "{member} is {head}'s…", guj: '{member} એ {head} ના શું થાય?' },
	frSameAs: { en: 'Same as {name}', guj: '{name} જેવું જ' },
	frChange: { en: 'Change', guj: 'બદલો' },
	frEdit: { en: 'Edit', guj: 'બદલો' },
	frThisMember: { en: 'this member', guj: 'આ સભ્ય' },
	frOwnMobile: {
		en: 'Does {name} have their own mobile number?',
		guj: 'શું {name} પાસે પોતાનો મોબાઇલ નંબર છે?'
	},
	frOwnEmail: {
		en: 'Does {name} have their own email?',
		guj: 'શું {name} પાસે પોતાનો ઇમેલ છે?'
	},
	frYes: { en: 'Yes', guj: 'હા' },
	frNoUseHeads: { en: "No, use {name}'s", guj: 'ના, {name} નો વાપરો' },
	frSaveMember: { en: 'Save member', guj: 'સભ્ય સાચવો' },
	frRemoveConfirm: { en: 'Remove {name} from the list?', guj: '{name} ને યાદીમાંથી દૂર કરવા છે?' },
	frAgeYears: { en: '{n} yrs', guj: '{n} વર્ષ' },
	frAddMemberHint: {
		en: 'Must for every member aged 10 and above',
		guj: '10 વર્ષ કે તેથી મોટા દરેક સભ્ય માટે ફરજિયાત'
	},
	frSubmit: { en: 'Review & pay', guj: 'તપાસો અને ચૂકવો' },
	frReviewTitle: { en: 'Check your details', guj: 'તમારી માહિતી તપાસો' },
	frPaySubmit: { en: 'Pay ₹{amount} & submit', guj: '₹{amount} ચૂકવો અને સબમિટ કરો' },
	frPaying: { en: 'Processing payment…', guj: 'ચુકવણી થઈ રહી છે…' },
	frDontClose: {
		en: 'Please do not close or refresh this page.',
		guj: 'કૃપા કરી આ પેજ બંધ કે રિફ્રેશ કરશો નહીં.'
	},
	frAlreadyRegistered: { en: 'You are already registered', guj: 'તમારી નોંધણી થઈ ગઈ છે' },
	frFillNewForm: { en: 'Fill a new form', guj: 'નવું ફોર્મ ભરો' },
	frErrRequired: { en: 'Please fill this', guj: 'કૃપા કરી આ ભરો' },
	frErrChoose: { en: 'Please choose one', guj: 'કૃપા કરી એક પસંદ કરો' },
	frErrDob: { en: 'Select day, month and year', guj: 'દિવસ, મહિનો અને વર્ષ પસંદ કરો' },
	frErrChild: {
		en: "Children below 10 years don't need registration.",
		guj: '10 વર્ષથી નાના બાળકોની નોંધણી જરૂરી નથી.'
	},
	frErrMobile: { en: 'Enter a 10-digit mobile number', guj: '10 અંકનો મોબાઇલ નંબર લખો' },
	frErrEmail: {
		en: 'Enter a correct email, e.g. name@gmail.com',
		guj: 'સાચો ઇમેલ લખો, દા.ત. name@gmail.com'
	},
	// Admin "Add registration" page (event registrations).
	fraTitle: { en: 'Add registration', guj: 'નોંધણી ઉમેરો' },
	fraClearForm: { en: 'Clear form', guj: 'ફોર્મ સાફ કરો' },
	fraClearConfirm: {
		en: 'Clear everything filled in this form?',
		guj: 'આ ફોર્મમાં ભરેલી બધી માહિતી સાફ કરવી છે?'
	},
	fraHead: { en: 'Head of family', guj: 'કુટુંબના વડા' },
	fraMember: { en: 'Member {n}', guj: 'સભ્ય {n}' },
	fraWhatsappSame: { en: 'WhatsApp on same number', guj: 'આ જ નંબર પર WhatsApp' },
	fraPaidBy: { en: 'Paid by', guj: 'ચુકવણીની રીત' },
	fraQr: { en: 'QR', guj: 'QR' },
	fraCash: { en: 'Cash', guj: 'રોકડ' },
	fraComplimentary: { en: 'Complimentary', guj: 'કોમ્પ્લિમેન્ટરી' },
	fraMarkPaidTitle: { en: 'Mark pending form as paid', guj: 'બાકી ફોર્મ ચૂકવેલ તરીકે નોંધો' },
	fraMarkPaidHint: {
		en: 'Filled online by the family. Check the details, choose how they paid, and save.',
		guj: 'કુટુંબે ઓનલાઇન ભર્યું છે. વિગતો તપાસો, ચુકવણીની રીત પસંદ કરો અને સાચવો.'
	},
	fraLoadPendingFailed: {
		en: 'Could not load this registration.',
		guj: 'આ નોંધણી લોડ થઈ શકી નહીં.'
	},
	fraNotPending: {
		en: 'This form is already paid.',
		guj: 'આ ફોર્મની ચુકવણી થઈ ગઈ છે.'
	},
	fraComplimentaryNote: {
		en: 'Note (optional), e.g. who gave the pass',
		guj: 'નોંધ (વૈકલ્પિક), દા.ત. પાસ કોણે આપ્યો'
	},
	fraSaveComplimentary: {
		en: 'Save & send complimentary pass',
		guj: 'સાચવો અને કોમ્પ્લિમેન્ટરી પાસ મોકલો'
	},
	fraScreenshot: {
		en: 'Payment screenshot (optional)',
		guj: 'ચુકવણીનો સ્ક્રીનશોટ (વૈકલ્પિક)'
	},
	fraUploadHint: { en: 'Click to upload', guj: 'અપલોડ કરવા ક્લિક કરો' },
	fraUploadTypes: { en: 'PNG, JPG up to 10MB', guj: 'PNG, JPG, 10MB સુધી' },
	fraUploading: { en: 'Uploading…', guj: 'અપલોડ થઈ રહ્યું છે…' },
	fraUploadFailed: {
		en: 'Could not upload the screenshot.',
		guj: 'સ્ક્રીનશોટ અપલોડ ન થયો.'
	},
	fraSave: { en: 'Save ₹{amount} & send pass', guj: '₹{amount} સાચવો અને પાસ મોકલો' },
	fraSaving: { en: 'Saving…', guj: 'સાચવી રહ્યા છીએ…' },
	fraSaveFailed: {
		en: 'Could not save. Please try again.',
		guj: 'સાચવી શકાયું નહીં. ફરી પ્રયાસ કરો.'
	},
	fraDuplicateTitle: { en: 'Mobile already registered', guj: 'મોબાઇલ પહેલેથી નોંધાયેલ છે' },
	fraDuplicateText: {
		en: '{mobile} is already in these paid registrations:',
		guj: '{mobile} આ ચૂકવાયેલી નોંધણીઓમાં પહેલેથી છે:'
	},
	fraSaveAnyway: { en: 'Save anyway', guj: 'છતાં સાચવો' }
} as const;

export type DictKey = keyof typeof dict;
