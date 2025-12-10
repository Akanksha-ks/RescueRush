// app/fake-call.tsx
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { Colors } from '../constants/Colors';

type CallerType = 'parent' | 'friend';
type ConversationState = 'greeting' | 'checking_in' | 'daily_update' | 'offering_help' | 'sharing_news' | 'confirming_location' | 'on_the_way' | 'family_update' | 'arriving' | 'emergency_check' | 'wrapping_up' | 'closing';

interface CallerProfile {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  voice: {
    rate: number;
    pitch: number;
    gender: 'male' | 'female';
  };
  personality: 'caring' | 'casual';
  typicalPhrases: string[];
}

interface ConversationNode {
  aiResponses: string[];
  userTriggers: string[];
  nextState: ConversationState;
  responseDelay?: number;
  minDuration?: number;
}

export default function FakeCallScreen() {
  const router = useRouter();
  const [isCallActive, setIsCallActive] = useState(false);
  const [isIncomingCall, setIsIncomingCall] = useState(false);
  const [callTime, setCallTime] = useState(0);
  const [selectedCaller, setSelectedCaller] = useState<CallerType | null>(null);
  const [sound, setSound] = useState<Audio.Sound>();
  const [isListening, setIsListening] = useState(false);
  const [conversationState, setConversationState] = useState<ConversationState>('greeting');
  const [lastUserInput, setLastUserInput] = useState('');
  const [conversationHistory, setConversationHistory] = useState<{speaker: 'AI' | 'User', message: string}[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [speechError, setSpeechError] = useState<string | null>(null);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const callTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sentenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const responseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const callerProfiles: Record<CallerType, CallerProfile> = {
    parent: {
      name: 'Mom',
      icon: 'woman',
      voice: {
        rate: 0.85,
        pitch: 1.3,
        gender: 'female'
      },
      personality: 'caring',
      typicalPhrases: [
        "Sweetie, are you okay? You sound different.",
        "I had a feeling I should check on you today.",
        "Do you need me to come get you right now?",
        "I'm always here for you, no matter what.",
      ]
    },
    friend: {
      name: 'Best Friend',
      icon: 'person',
      voice: {
        rate: 1.0,
        pitch: 1.0,
        gender: 'female'
      },
      personality: 'casual',
      typicalPhrases: [
        "Hey! What's happening? You sound off.",
        "Do you need an emergency exit?",
        "I can be your excuse to leave.",
        "I've always got your back, you know that."
      ]
    }
  };

  const getConversationFlow = (caller: CallerType): Partial<Record<ConversationState, ConversationNode>> => {
    const isParent = caller === 'parent';
    
    if (isParent) {
      return {
        greeting: {
          aiResponses: [
            "Hey sweetie, how are you doing today?",
            "I was just thinking about you and thought I'd call.",
            "How's your day going so far? You sound a bit tired.",
            "I had a feeling I should check in on you today.",
            "You know, I was just looking at our family photos from last summer.",
            "It feels like it's been ages since we had a proper chat.",
            "How's everything with your new apartment?",
            "I hope you're taking care of yourself properly.",
            "Your dad was asking about you just this morning.",
            "We both miss having you around the house.",
            "You know you can always come home if you need anything.",
            "I made your favorite cookies yesterday, thinking of you.",
            "The house feels so quiet without you around.",
            "I hope you're eating well and getting enough sleep.",
            "You work so hard, I worry about you sometimes.",
            "Remember to take breaks and relax when you can.",
            "Your childhood friend Sarah asked about you the other day.",
            "Time really flies, doesn't it? Feels like just yesterday you were in high school.",
            "I was cleaning your room and found some of your old books.",
            "The weather has been so nice lately, perfect for a visit.",
            "I've been trying some new recipes you might like.",
            "Your cousin is getting married next month, can you believe it?",
            "The garden is blooming beautifully this year.",
            "I was thinking we could plan a family dinner soon.",
            "Your brother says hello, he misses you too.",
            "I hope you're making time for friends and fun activities.",
            "You always had such a busy schedule, even as a kid.",
            "I remember when you used to call me every day after school.",
            "Those were such precious times, I cherish every memory.",
            "You've grown into such a wonderful person, I'm so proud of you."
          ],
          userTriggers: ['good', 'fine', 'tired', 'busy', 'okay', 'hey', 'hi', 'hello'],
          nextState: 'daily_update',
          minDuration: 60000 // 1 minute minimum
        },
        daily_update: {
          aiResponses: [
            "That sounds like a long day. Have you eaten properly today?",
            "You know you should take better care of yourself.",
            "I was just talking to your dad about you the other day.",
            "How's work been treating you lately?",
            "You sound a bit stressed, is everything okay at work?",
            "I hope you're not pushing yourself too hard.",
            "Remember that time you worked so hard on your science project?",
            "You've always been so dedicated to everything you do.",
            "Your dedication is admirable but don't forget to take care of yourself.",
            "I was reading about stress management techniques the other day.",
            "Maybe you should try some meditation or yoga?",
            "Your aunt called yesterday, she was asking about you.",
            "She always says you're the smartest in the family.",
            "Your grandparents would be so proud of you too.",
            "I was looking at your baby pictures yesterday.",
            "You were such a happy child, always smiling.",
            "You had the most beautiful curly hair when you were little.",
            "Your first steps, your first words... such precious memories.",
            "Now look at you, all grown up and independent.",
            "But you'll always be my little baby, you know that?",
            "I keep all your childhood drawings in a special box.",
            "Your kindergarten teacher said you were the most creative in class.",
            "You always had such a big imagination.",
            "Remember when you wanted to be an astronaut?",
            "You'd spend hours looking at the stars through your telescope.",
            "Your curiosity was always one of your best qualities.",
            "You never stopped asking questions and learning new things.",
            "That's why you're so successful now, I'm sure.",
            "But success isn't everything, remember to be happy too.",
            "Your happiness means more to me than anything else."
          ],
          userTriggers: ['yes', 'no', 'food', 'work', 'school', 'parents', 'dad', 'mom'],
          nextState: 'family_update',
          minDuration: 60000 // 1 minute minimum
        },
        family_update: {
          aiResponses: [
            "Speaking of family, your aunt was asking about you recently.",
            "We're all doing well here, just missing having you around.",
            "Your dad was thinking we should plan a family dinner soon.",
            "Everyone sends their love and says they miss you.",
            "Your brother got a promotion at work last week.",
            "He's doing so well, just like you.",
            "Your sister is thinking about going back to school.",
            "She always looks up to you, you know.",
            "The whole family is so proud of both of you.",
            "Your cousin just had a baby girl last month.",
            "She's absolutely beautiful, looks just like your grandmother.",
            "Family gatherings aren't the same without you.",
            "We always tell stories about you when you were little.",
            "Remember our family vacations to the beach?",
            "Those were some of the best times of my life.",
            "You and your brother would build sandcastles for hours.",
            "Your dad would take you swimming in the ocean.",
            "We'd have picnics and watch the sunset together.",
            "I wish we could go back to those simple days sometimes.",
            "But I'm so proud of the life you've built for yourself.",
            "Your grandparents' anniversary is coming up next month.",
            "We're planning a small family gathering for it.",
            "It would mean so much if you could come.",
            "Everyone would love to see you.",
            "Your grandmother asks about you every time I visit.",
            "She keeps all your photos on her refrigerator.",
            "You were always her favorite, you know.",
            "She loves hearing about all your accomplishments.",
            "Family is so important, it's our foundation.",
            "No matter where life takes you, we'll always be here for you."
          ],
          userTriggers: ['miss', 'family', 'dinner', 'parents', 'love'],
          nextState: 'checking_in',
          minDuration: 60000 // 1 minute minimum
        },
        checking_in: {
          aiResponses: [
            "But enough about us, how are you really feeling?",
            "You know you can tell me if something's bothering you.",
            "Is everything okay with your living situation?",
            "You sound a bit stressed, is there anything going on?",
            "A mother always knows when something's wrong.",
            "I've been feeling like I should check in on you.",
            "You haven't been yourself lately, I can tell.",
            "Is there anything you want to talk about?",
            "You know I'm always here to listen, no judgment.",
            "Sometimes just talking about things can help.",
            "I remember when you were little and would tell me everything.",
            "You'd come home from school and share your whole day.",
            "Those conversations meant the world to me.",
            "I still cherish those moments we shared.",
            "Now that you're older, I know you have your own life.",
            "But I hope you know I'm still here for you.",
            "Nothing you could say would ever change how much I love you.",
            "You're my child, and that bond is forever.",
            "If you're going through something difficult, let me help.",
            "That's what family is for, to support each other.",
            "You've always been so strong and independent.",
            "But even the strongest people need support sometimes.",
            "There's no shame in asking for help when you need it.",
            "I've learned that over the years myself.",
            "Life has its challenges for everyone.",
            "What matters is how we face them together.",
            "You don't have to carry everything on your own.",
            "Let me share some of that burden with you.",
            "That's what mothers are for, to lighten the load.",
            "Please, sweetie, tell me what's really going on."
          ],
          userTriggers: ['stressed', 'tired', 'help', 'need', 'problem', 'issue', 'location'],
          nextState: 'offering_help',
          minDuration: 60000 // 1 minute minimum
        },
        offering_help: {
          aiResponses: [
            "Do you need me to come get you right now?",
            "I can be there if you need anything at all.",
            "You know I'm always here for you, no matter what time.",
            "Just tell me what you need and I'll make it happen.",
            "I can drop everything and come to you immediately.",
            "Your safety and happiness are my top priority.",
            "Nothing is more important to me than you are.",
            "I'll always put you first, you know that.",
            "Whatever you need, wherever you are, I'm there.",
            "That's the promise I made when you were born.",
            "To always be there for you, through everything.",
            "And I've never broken that promise, have I?",
            "Through scraped knees and broken hearts.",
            "Through exams and job interviews.",
            "Through all of life's ups and downs.",
            "And I'll be here for whatever comes next.",
            "That's the beautiful thing about being a parent.",
            "This love never fades, it only grows stronger.",
            "Every day I love you more than the day before.",
            "You're the best thing that ever happened to me.",
            "Watching you grow has been my greatest joy.",
            "And now, seeing the person you've become.",
            "It fills my heart with so much pride.",
            "But you'll always be my little one to me.",
            "No matter how old you get or where life takes you.",
            "My love for you is constant and unchanging.",
            "Like the North Star, always there to guide you.",
            "So let me help you now, like I always have.",
            "Tell me what you need, and consider it done.",
            "I'm already grabbing my keys and getting ready."
          ],
          userTriggers: ['yes', 'please', 'help', 'come', 'now', 'pickup', 'location'],
          nextState: 'confirming_location',
          minDuration: 60000 // 1 minute minimum
        },
        confirming_location: {
          aiResponses: [
            "Okay, so you're at the usual coffee shop downtown?",
            "I know exactly where that is near your work.",
            "That's not too far from here, maybe 15 minutes away.",
            "I remember that place, we went there together last month.",
            "They have those wonderful pastries you like so much.",
            "I'll bring you some comfort food from home too.",
            "Maybe some of that soup you always loved.",
            "And those cookies I baked yesterday.",
            "Nothing solves problems like good food and family.",
            "I remember when you were little and would get upset.",
            "A hug and some cookies always made things better.",
            "Some things never change, do they?",
            "The solutions are often simpler than we think.",
            "Sometimes all we need is someone who cares.",
            "And I'll always care more than anyone else.",
            "You're my heart walking around outside my body.",
            "That's how it feels to be a mother.",
            "Your pain is my pain, your joy is my joy.",
            "We're connected in ways that can't be broken.",
            "No distance or time can change that bond.",
            "It's the most powerful force in the universe.",
            "Stronger than anything else I've ever known.",
            "It gives me strength when I need it most.",
            "And I hope it gives you strength too.",
            "Knowing you're always loved, no matter what.",
            "That you always have a safe place to turn.",
            "A soft landing when you fall.",
            "A warm embrace when you're cold.",
            "A listening ear when you need to talk.",
            "That's what family is for, my dear."
          ],
          userTriggers: ['yes', 'correct', 'right', 'yeah', 'okay'],
          nextState: 'on_the_way',
          minDuration: 60000 // 1 minute minimum
        }
      };
    } else {
      // Friend conversation flow
      return {
        greeting: {
          aiResponses: [
            "Hey! What's up? You called at the perfect time.",
            "Yo! I was just thinking about texting you.",
            "Hey! Long time no talk, what's going on?",
            "Hey! Perfect timing, I was just free.",
            "I was just scrolling through our old photos.",
            "Remember that crazy road trip we took last year?",
            "That was probably the best weekend of my life.",
            "We should definitely plan another one soon.",
            "I miss our random adventures together.",
            "You always know how to make things fun.",
            "Even the most boring tasks become memorable with you.",
            "Remember when we got lost trying to find that concert?",
            "We ended up having more fun than if we'd actually gone.",
            "Sometimes the unplanned moments are the best.",
            "You taught me that, you know.",
            "To enjoy the journey, not just the destination.",
            "That's become my life philosophy now.",
            "And I have you to thank for that.",
            "You've always been such a positive influence.",
            "Even when things get tough, you find the silver lining.",
            "I really admire that about you.",
            "Not many people have that kind of outlook.",
            "It's one of the things that makes you special.",
            "Our friendship means so much to me.",
            "Through all these years, through everything.",
            "You've always been there when I needed you.",
            "And I hope you know I'll always be here for you.",
            "That's what real friendship is about.",
            "Being there through the good times and bad.",
            "No judgments, just support and understanding."
          ],
          userTriggers: ['hey', 'hi', 'hello', 'whats up', 'nothing'],
          nextState: 'checking_in',
          minDuration: 60000 // 1 minute minimum
        },
        checking_in: {
          aiResponses: [
            "So what's really going on? You sound a bit off.",
            "Everything good? You don't sound like yourself.",
            "You doing okay? I can tell something's up.",
            "What's happening? You know you can tell me anything.",
            "I know you better than anyone, remember?",
            "We've been through too much together.",
            "I can always tell when something's bothering you.",
            "It's in your voice, the way you say things.",
            "After all these years, I know all your tells.",
            "Like when you're stressed but trying to hide it.",
            "Or when you're worried but don't want to burden anyone.",
            "But you could never be a burden to me.",
            "That's not how real friendship works.",
            "We carry each other's burdens together.",
            "That's what makes the load lighter.",
            "Remember when I was going through that tough breakup?",
            "You were there for me every single day.",
            "Even when I was being difficult and moody.",
            "You never gave up on me, not once.",
            "And I'll never give up on you either.",
            "That's a promise I intend to keep forever.",
            "You're stuck with me, like it or not.",
            "Through thick and thin, good times and bad.",
            "That's our friendship motto, right?",
            "We've said it to each other so many times.",
            "And I meant it every single time.",
            "I know you meant it too.",
            "So whatever's going on, you can tell me.",
            "No matter how big or small it seems.",
            "If it matters to you, it matters to me."
          ],
          userTriggers: ['stressed', 'tired', 'help', 'need', 'situation'],
          nextState: 'offering_help',
          minDuration: 60000 // 1 minute minimum
        },
        offering_help: {
          aiResponses: [
            "Do you need me to come rescue you?",
            "I can totally be your emergency exit right now.",
            "Want me to come pick you up?",
            "I can be there in like 10 minutes if you need.",
            "You know I love a good rescue mission.",
            "Makes me feel like a superhero or something.",
            "Remember that time I had to rescue you from that awful date?",
            "That was actually kind of fun, in a weird way.",
            "We ended up getting ice cream and laughing about it.",
            "Some of our best memories start with difficult situations.",
            "We always manage to find the fun in everything.",
            "That's our special talent, I think.",
            "Turning lemons into lemonade, or whatever.",
            "But better, because we do it together.",
            "Everything's better when we're together.",
            "Even the tough stuff becomes manageable.",
            "Because we face it as a team.",
            "You and me against the world, right?",
            "That's how it's always been.",
            "Since we were kids on the playground.",
            "Who would have thought we'd still be so close?",
            "But I'm really glad we are.",
            "You're the constant in my life.",
            "The one person I can always count on.",
            "And I hope you feel the same about me.",
            "Because I'll always have your back.",
            "No questions asked, no explanations needed.",
            "That's just how our friendship works.",
            "It's the easiest, most natural thing in the world.",
            "So let me help you now, like you've helped me so many times."
          ],
          userTriggers: ['yes', 'please', 'help', 'come', 'now'],
          nextState: 'confirming_location',
          minDuration: 60000 // 1 minute minimum
        },
        confirming_location: {
          aiResponses: [
            "Okay, you're at that spot we went to last time?",
            "I know exactly where that is!",
            "Perfect, I'm not too far from there.",
            "Cool, I can be there super quick.",
            "I remember that place, we had such a good time.",
            "Was that the place with the amazing music?",
            "Or was it the one with the great atmosphere?",
            "We've been to so many places together.",
            "It all kind of blends together after a while.",
            "But each memory is special in its own way.",
            "Like that time we tried to learn salsa dancing.",
            "We were so terrible but had so much fun.",
            "Or when we attempted to cook that complicated recipe.",
            "The kitchen was a disaster but the food was amazing.",
            "We should do more of those random activities.",
            "Life's too short to always be serious.",
            "We need more spontaneous adventures.",
            "More laughing until our stomachs hurt.",
            "More staying up too late talking about everything.",
            "Those are the moments that really matter.",
            "Not the fancy achievements or expensive things.",
            "But the simple joy of true friendship.",
            "The comfort of being completely yourself with someone.",
            "Knowing they accept you exactly as you are.",
            "Flaws and all, mistakes and everything.",
            "That's rare, you know?",
            "Not everyone finds a friendship like ours.",
            "We're really lucky to have each other.",
            "I never take that for granted, not for a second.",
            "You're one of the best parts of my life."
          ],
          userTriggers: ['yes', 'correct', 'right', 'yeah'],
          nextState: 'on_the_way',
          minDuration: 60000 // 1 minute minimum
        }
      };
    }
  };

  useEffect(() => {
    return () => {
      cleanupCall();
    };
  }, []);

  const cleanupCall = () => {
    if (sound) {
      sound.unloadAsync();
    }
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
    }
    if (sentenceTimerRef.current) {
      clearTimeout(sentenceTimerRef.current);
    }
    if (responseTimerRef.current) {
      clearTimeout(responseTimerRef.current);
    }
    if (stateTimerRef.current) {
      clearTimeout(stateTimerRef.current);
    }
    Speech.stop();
    setIsListening(false);
    setIsSpeaking(false);
    setCurrentSentenceIndex(0);
  };

  const selectCaller = (caller: CallerType) => {
    setSelectedCaller(caller);
  };

  const initiateFakeCall = async () => {
    if (!selectedCaller) {
      Alert.alert('Select Caller', 'Please choose who should call you first.');
      return;
    }

    try {
      setIsIncomingCall(true);
      Vibration.vibrate([500, 500, 500], true);

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      setTimeout(() => {
        if (isIncomingCall && !isCallActive) {
          answerCall();
        }
      }, 8000);

    } catch (error) {
      console.error('Fake call initiation error:', error);
    }
  };

  const answerCall = async () => {
    try {
      Vibration.cancel();
      setIsIncomingCall(false);
      setIsCallActive(true);
      setConversationState('greeting');
      setConversationHistory([]);
      setIsSpeaking(false);
      setCurrentSentenceIndex(0);
      setSpeechError(null);
      
      callTimerRef.current = setInterval(() => {
        setCallTime(prev => prev + 1);
        
        if (callTime >= 300) { // 5 minutes maximum
          endCall();
        }
      }, 1000);

      setTimeout(() => {
        startAIConversation();
      }, 1000);

    } catch (error) {
      console.error('Answer call error:', error);
    }
  };

  const startAIConversation = () => {
    if (!selectedCaller) return;

    const conversationFlow = getConversationFlow(selectedCaller);
    const currentNode = conversationFlow[conversationState];
    
    if (!currentNode) {
      console.error('No conversation node found for state:', conversationState);
      return;
    }

    setIsSpeaking(true);
    setCurrentSentenceIndex(0);
    speakSentencesWithDelay(currentNode.aiResponses, 0);

    if (currentNode.minDuration) {
      stateTimerRef.current = setTimeout(() => {
        if (isCallActive && !isSpeaking && !isListening) {
          advanceConversation();
        }
      }, currentNode.minDuration);
    }
  };

  const speakSentencesWithDelay = (sentences: string[], index: number) => {
    if (index >= sentences.length) {
      setIsSpeaking(false);
      setCurrentSentenceIndex(0);
      
      setTimeout(() => {
        if (isCallActive) {
          startListening();
        }
      }, 2000);
      return;
    }

    const sentence = sentences[index];
    setCurrentSentenceIndex(index);
    
    console.log(`Speaking: "${sentence}"`);
    
    speakAIResponse(sentence, () => {
      console.log(`Finished speaking: "${sentence}"`);
      setConversationHistory(prev => [...prev, { speaker: 'AI', message: sentence }]);
      
      // Fixed delay of 3-4 seconds between sentences
      const delay = 3000 + Math.random() * 1000; // 3-4 seconds
      
      console.log(`Waiting ${Math.round(delay)}ms before next sentence`);
      
      sentenceTimerRef.current = setTimeout(() => {
        speakSentencesWithDelay(sentences, index + 1);
      }, delay);
    });
  };

  const speakAIResponse = async (message: string, onDone?: () => void) => {
    if (!selectedCaller) return;

    try {
      const voiceConfig = callerProfiles[selectedCaller].voice;
      
      // Stop any previous speech
      await Speech.stop();
      
      // Speak the new message
      await Speech.speak(message, {
        rate: voiceConfig.rate,
        pitch: voiceConfig.pitch,
        onDone: () => {
          console.log('Speech completed successfully');
          setSpeechError(null);
          onDone?.();
        },
        onError: (err: any) => {
          console.error('Speech error:', err);
          const errMsg = err instanceof Error ? err.message : String(err);
          setSpeechError(errMsg);
          onDone?.();
        }
      });
    } catch (err: unknown) {
      console.error('Speech synthesis error:', err);
      const errMsg = err instanceof Error ? err.message : String(err);
      setSpeechError(errMsg);
      onDone?.();
    }
  };

  const advanceConversation = () => {
    if (!selectedCaller) return;

    const conversationFlow = getConversationFlow(selectedCaller);
    const currentNode = conversationFlow[conversationState];
    
    if (!currentNode) return;

    setConversationState(currentNode.nextState);
    
    setTimeout(() => {
      if (isCallActive) {
        startAIConversation();
      }
    }, 2000);
  };

  const startListening = async () => {
    try {
      setIsListening(true);
      
      const listenDuration = 6000 + Math.random() * 4000;
      
      setTimeout(() => {
        if (isCallActive && isListening) {
          simulateVoiceInput();
        }
      }, listenDuration);

    } catch (error) {
      console.error('Listening error:', error);
      setIsListening(false);
    }
  };

  const simulateVoiceInput = () => {
    if (!selectedCaller) return;

    const userResponses = {
      greeting: [
        "Hey, I'm okay just been really busy",
        "Hi! It's good to hear from you",
        "Hey, I'm doing alright, how are you?",
        "Hi, just dealing with a long day"
      ],
      daily_update: [
        "Yeah it's been pretty hectic lately",
        "Work has been keeping me really busy",
        "I've been meaning to call you actually",
        "Just trying to get through the week"
      ],
      family_update: [
        "I miss everyone too",
        "We should definitely plan something soon",
        "Tell everyone I said hello",
        "I'd love to see everyone"
      ],
      checking_in: [
        "I'm just feeling a bit overwhelmed",
        "Could really use some help actually",
        "I'm not in the best situation right now",
        "Things are a bit stressful here"
      ],
      offering_help: [
        "Yes, could you please come get me?",
        "I could really use your help right now",
        "That would be amazing, thank you",
        "Please, I need to get out of here"
      ],
      confirming_location: [
        "Yes, that's exactly right",
        "Yeah, I'm at our usual spot",
        "Correct, thank you for coming",
        "Yes, please hurry"
      ]
    };

    const responses = userResponses[conversationState as keyof typeof userResponses] || ["I'm here"];
    const userMessage = responses[Math.floor(Math.random() * responses.length)];
    
    processUserInput(userMessage);
  };

  const processUserInput = (userMessage: string) => {
    if (!selectedCaller) return;

    setLastUserInput(userMessage);
    setIsListening(false);
    
    setConversationHistory(prev => [...prev, { speaker: 'User', message: userMessage }]);

    const conversationFlow = getConversationFlow(selectedCaller);
    const currentNode = conversationFlow[conversationState];
    
    if (!currentNode) return;

    const responseDelay = currentNode.responseDelay || 2500;

    responseTimerRef.current = setTimeout(() => {
      if (isCallActive) {
        setConversationState(currentNode.nextState);
        startAIConversation();
      }
    }, responseDelay);
  };

  const endCall = async () => {
    cleanupCall();
    setIsCallActive(false);
    setIsIncomingCall(false);
    setCallTime(0);
    setConversationState('greeting');
    setSelectedCaller(null);
    setIsSpeaking(false);
    setCurrentSentenceIndex(0);
    
    if (callTime >= 180) {
      Alert.alert('Call Completed', '3+ minute conversation completed successfully!');
    } else {
      Alert.alert('Call Ended', 'The fake call has been ended.');
    }
    router.back();
  };

  const rejectCall = () => {
    cleanupCall();
    setIsIncomingCall(false);
    setSelectedCaller(null);
    router.back();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Caller selection screen
  if (!isIncomingCall && !isCallActive) {
    return (
      <View style={styles.container}>
        <View style={styles.selectionContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Choose Your Caller</Text>
            <Text style={styles.subtitle}>
              Select who should call you. Each conversation includes extended natural dialogue lasting 3+ minutes.
            </Text>
          </View>

          <View style={styles.callerGrid}>
            {(Object.entries(callerProfiles) as [CallerType, CallerProfile][]).map(([type, profile]) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.callerCard,
                  selectedCaller === type && styles.callerCardSelected
                ]}
                onPress={() => selectCaller(type)}
              >
                <Ionicons 
                  name={profile.icon} 
                  size={40} 
                  color={selectedCaller === type ? Colors.white : Colors.primaryBlue} 
                />
                <Text style={[
                  styles.callerName,
                  selectedCaller === type && styles.callerNameSelected
                ]}>
                  {profile.name}
                </Text>
                <Text style={styles.callerPersonality}>
                  {profile.personality}
                </Text>
                <Text style={styles.voiceInfo}>
                  {profile.voice.gender === 'male' ? 'Male' : 'Female'} voice
                </Text>
                <Text style={styles.voiceInfo}>
                  3+ minute conversation
                </Text>
                {selectedCaller === type && (
                  <Ionicons name="checkmark-circle" size={20} color={Colors.white} style={styles.selectedIcon} />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {selectedCaller && (
            <TouchableOpacity
              style={styles.initiateButton}
              onPress={initiateFakeCall}
            >
              <Ionicons name="call-outline" size={32} color={Colors.white} />
              <Text style={styles.initiateButtonText}>
                Call {callerProfiles[selectedCaller].name}
              </Text>
            </TouchableOpacity>
          )}

          <Text style={styles.instructions}>
            Each call includes extended natural conversation with 3-4 second pauses between sentences, lasting 3+ minutes total with meaningful dialogue.
          </Text>
        </View>
      </View>
    );
  }

  if (isIncomingCall && selectedCaller) {
    const profile = callerProfiles[selectedCaller];
    return (
      <Animated.View style={[styles.container, { transform: [{ scale: pulseAnim }] }]}>
        <View style={styles.incomingCallContainer}>
          <View style={styles.callerInfo}>
            <View style={styles.callerPhoto}>
              <Ionicons name={profile.icon} size={80} color={Colors.white} />
            </View>
            <Text style={styles.callerName}>{profile.name}</Text>
            <Text style={styles.phoneNumber}>+1 (555) 123-4567</Text>
            <Text style={styles.callStatus}>Incoming Call...</Text>
          </View>

          <View style={styles.callButtons}>
            <TouchableOpacity
              style={[styles.callButton, styles.rejectButton]}
              onPress={rejectCall}
            >
              <Ionicons name="call" size={32} color={Colors.white} style={{ transform: [{ rotate: '135deg' }] }} />
              <Text style={styles.rejectButtonText}>Decline</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.callButton, styles.answerButton]}
              onPress={answerCall}
            >
              <Ionicons name="call" size={32} color={Colors.white} />
              <Text style={styles.answerButtonText}>Answer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    );
  }

  if (isCallActive && selectedCaller) {
    const profile = callerProfiles[selectedCaller];
    const conversationFlow = getConversationFlow(selectedCaller);
    const currentNode = conversationFlow[conversationState];
    
    return (
      <View style={styles.container}>
        <View style={styles.activeCallContainer}>
          <View style={styles.callerInfo}>
            <View style={styles.callerPhoto}>
              <Ionicons name={profile.icon} size={80} color={Colors.white} />
            </View>
            <Text style={styles.callerName}>{profile.name}</Text>
            <Text style={styles.callTime}>{formatTime(callTime)}</Text>
            <Text style={styles.callStatus}>
              {isListening 
                ? 'Listening...' 
                : isSpeaking 
                  ? `Speaking... (${currentSentenceIndex + 1}/${currentNode?.aiResponses?.length ?? 0})`
                  : `${profile.name} is thinking...`}
            </Text>
            
            {speechError && (
              <View style={styles.errorMessage}>
                <Text style={styles.errorText}>Speech Error: {speechError}</Text>
              </View>
            )}
            
            {lastUserInput && (
              <View style={styles.lastMessage}>
                <Text style={styles.lastMessageText}>You: {lastUserInput}</Text>
              </View>
            )}
          </View>

          <View style={styles.conversationContainer}>
            <Text style={styles.conversationTitle}>
              Conversation ({conversationState.replace(/_/g, ' ')})
            </Text>
            <View style={styles.conversationHistory}>
              {conversationHistory.slice(-8).map((item, index) => (
                <View key={index} style={[
                  styles.messageBubble,
                  item.speaker === 'AI' ? styles.aiBubble : styles.userBubble
                ]}>
                  <Text style={[
                    styles.messageText,
                    item.speaker === 'AI' ? styles.aiMessageText : styles.userMessageText
                  ]}>
                    {item.speaker === 'AI' ? `${profile.name}: ` : 'You: '}{item.message}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.callControls}>
            <Text style={styles.durationText}>
              Target: 3:00 | Current: {formatTime(callTime)}
            </Text>
            <TouchableOpacity
              style={styles.endCallButton}
              onPress={endCall}
            >
              <Ionicons name="call" size={32} color={Colors.white} style={{ transform: [{ rotate: '135deg' }] }} />
              <Text style={styles.endCallButtonText}>End Call</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  selectionContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  incomingCallContainer: {
    flex: 1,
    backgroundColor: Colors.primaryBlue,
    justifyContent: 'space-between',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  activeCallContainer: {
    flex: 1,
    backgroundColor: Colors.successGreen,
    justifyContent: 'space-between',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
    lineHeight: 22,
  },
  callerGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 40,
  },
  callerCard: {
    width: '45%',
    backgroundColor: Colors.white,
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  callerCardSelected: {
    backgroundColor: Colors.primaryBlue,
    borderColor: Colors.primaryBlue,
  },
  callerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginTop: 8,
  },
  callerNameSelected: {
    color: Colors.white,
  },
  callerPersonality: {
    fontSize: 12,
    color: Colors.gray,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  voiceInfo: {
    fontSize: 10,
    color: Colors.gray,
    marginTop: 2,
    textAlign: 'center',
  },
  selectedIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  callerInfo: {
    alignItems: 'center',
  },
  callerPhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  phoneNumber: {
    fontSize: 16,
    color: Colors.white,
    opacity: 0.8,
    marginBottom: 8,
  },
  callStatus: {
    fontSize: 18,
    color: Colors.white,
    opacity: 0.9,
    marginBottom: 10,
  },
  callTime: {
    fontSize: 24,
    color: Colors.white,
    marginBottom: 8,
  },
  errorMessage: {
    backgroundColor: Colors.emergencyRed,
    padding: 10,
    borderRadius: 20,
    marginTop: 10,
  },
  errorText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '500',
  },
  lastMessage: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 10,
    borderRadius: 20,
    marginTop: 10,
  },
  lastMessageText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
  conversationContainer: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    maxHeight: 250,
  },
  conversationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 10,
  },
  conversationHistory: {
    flex: 1,
  },
  messageBubble: {
    padding: 8,
    borderRadius: 12,
    marginBottom: 8,
    maxWidth: '90%',
  },
  aiBubble: {
    backgroundColor: Colors.lightGray,
    alignSelf: 'flex-start',
  },
  userBubble: {
    backgroundColor: Colors.primaryBlue,
    alignSelf: 'flex-end',
  },
  messageText: {
    fontSize: 12,
  },
  aiMessageText: {
    color: Colors.darkGray,
  },
  userMessageText: {
    color: Colors.white,
  },
  callButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  callControls: {
    alignItems: 'center',
  },
  durationText: {
    color: Colors.white,
    fontSize: 14,
    marginBottom: 10,
    fontWeight: '600',
  },
  callButton: {
    alignItems: 'center',
    padding: 20,
  },
  rejectButton: {
    backgroundColor: Colors.emergencyRed,
    borderRadius: 40,
    padding: 20,
  },
  answerButton: {
    backgroundColor: Colors.successGreen,
    borderRadius: 40,
    padding: 20,
  },
  rejectButtonText: {
    color: Colors.white,
    fontSize: 14,
    marginTop: 8,
    fontWeight: '600',
  },
  answerButtonText: {
    color: Colors.white,
    fontSize: 14,
    marginTop: 8,
    fontWeight: '600',
  },
  endCallButton: {
    backgroundColor: Colors.emergencyRed,
    borderRadius: 40,
    padding: 20,
    alignItems: 'center',
    minWidth: 150,
  },
  endCallButtonText: {
    color: Colors.white,
    fontSize: 16,
    marginTop: 8,
    fontWeight: '600',
  },
  initiateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryBlue,
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  initiateButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
  instructions: {
    fontSize: 14,
    color: Colors.gray,
    textAlign: 'center',
    lineHeight: 20,
  },
});