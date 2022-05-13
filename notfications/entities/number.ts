export interface YtelNumberOld {
  ApiVersion: string;
  AccountSid: string;
  PhoneSid: string;
  FriendlyName: string;
  PhoneNumber: string;
  VoiceUrl: string;
  VoiceMethod: string;
  VoiceFallbackUrl: string;
  VoiceFallbackMthod: string;
  DateCreated: string;
  CostofRenewal: string;
  Region: string;
  DateofRenewal: string;
  SMSRequestUrl: string;
  SMSMethod: string;
  SMSFallbackUrl: string;
  SMSFallbackMethod: string;
  HeartbeatUrl: string;
  HeartbeatMethod: string;
  HangupCallback: string;
  HangupCallbackMethod: string;
  VoiceEnable: string;
  MmsEnable: string;
  SmsEnable: string;
}

export interface YtelNumber {
  accountSid: string;
  phoneSid: string;
  phoneNumber: string;
  voiceUrl: string;
  voiceMethod: string;
  voiceFallbackUrl: string;
  voiceFallbackMethod: string;
  renewalDate: number,
  purchaseDate: number,
  region: string;
  timezone: -20,
  smsUrl: string;
  smsMethod: string;
  smsFallbackUrl: string;
  smsFallbackMethod: string;
  heartbeatUrl: string;
  heartbeatMethod: string;
  hangupCallbackUrl: string;
  hangupCallbackMethod: string;
  attributes: string[];
  numberType: number;
  reputationDate: number;
  reputationLevel: string;
  reputationResults: any;
  ftcComplaintCount: number;
}

export interface Number {
  phoneNumber: string;
  phoneSid: string;
  accountSid: string;
  dateCreated: number;
  region: string;
  dateofRenewal: number;
}