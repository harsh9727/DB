export type StepId =
  | 'password'
  | 'welcome'
  | 'cake'
  | 'puzzle'
  | 'memories'
  | 'letter'
  | 'gift'
  | 'quiz'
  | 'fireworks'
  | 'thankyou';

export interface StepDefinition {
  id: StepId;
  index: number;
  title: string;
  subtitle?: string;
  isUnlocked: boolean;
  music?: string;
}

export interface BirthdayExperienceConfig {
  recipientName: string;
  romanticTitle: string;
  welcomeMessage: string;
  welcomeSubtitle: string;
  passwords: string[];
  passwordHint?: string;
  media: {
    passwordBackground: string;
    welcomeBackground: string;
    welcomeMediaType?: 'image' | 'video';
    welcomePhoto?: string;
    welcomePortraitVideo?: string;
    welcomeVideo?: string;
    romanticPhoto?: string;
    cupcakeImage?: string;
    puzzlePhoto?: string;
    puzzleBackground?: string;
  };
}
