export interface YtelNumber {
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

export interface Number {
  phoneNumber: string;
  phoneSid: string;
  friendlyName: string;
  dateCreated: string;
  region: string;
  dateofRenewal: string;
}