import { afterLevelTest } from '@/lib/guest';
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { useBrandBody } from "@/components/brand/brand";
import {
  GraduationCap, Briefcase, BookOpen, Building, Stethoscope, Scale,
  Check, ArrowRight, ArrowLeft, BookOpenCheck, Users, Globe, Baby,
  FileText, MessageSquare, Mail, UserCheck, Brain, Target, Loader2, Headphones,
  PhoneOutgoing, PhoneIncoming, PhoneCall, Car, Wrench, UserCog, Compass
} from "lucide-react";

// ==================== INTERFACES ====================

interface QuestionOption {
  value: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

interface Question {
  id: string;
  title: string;
  description: string;
  field: string;
  options: QuestionOption[];
}

// The server never sends the correct answer: grading happens server-side.
interface LevelTestQuestion {
  questionIndex: number;
  questionId: string;
  questionText: string;
  options: string[];
}

interface LevelTestAnswer {
  questionId: string;
  userAnswer: string; // "" = "Je ne sais pas"
}

interface LevelTestReviewItem {
  questionText: string;
  userAnswer: string | null;
  correctAnswer: string;
  correct: boolean;
}

interface LevelTestResult {
  determinedLevel: string;
  determinedLevelLabel: string;
  levelDescription: string;
  correctAnswers: number;
  totalQuestions: number;
  successPercentage: number;
  strengths: string;
  weaknesses: string;
  recommendations: string;
  internalLevel: string;
  review: LevelTestReviewItem[];
}

// ==================== QUESTION DEFINITIONS ====================

// Question 1: Profile Type (determines the path)
const profileTypeQuestion: Question = {
  id: "profileType",
  title: "Quel est votre profil ?",
  description: "Cela déterminera le parcours adapté à vos besoins",
  field: "profileType",
  options: [
    {
      value: "STUDENT",
      label: "Étudiant",
      icon: <GraduationCap className="w-8 h-8" />,
      description: "Je suis étudiant(e) ou je prépare des examens"
    },
    {
      value: "PROFESSIONAL",
      label: "Professionnel",
      icon: <Briefcase className="w-8 h-8" />,
      description: "J'utilise le français pour mon travail"
    },
    {
      value: "PROFESSOR",
      label: "Professeur",
      icon: <BookOpenCheck className="w-8 h-8" />,
      description: "J'enseigne en utilisant le français"
    },
    {
      value: "TCF",
      label: "Préparation TCF",
      icon: <FileText className="w-8 h-8" />,
      description: "Je prépare le Test de Connaissance du Français"
    },
    {
      value: "GENERAL_VOCAB",
      label: "Général",
      icon: <Compass className="w-8 h-8" />,
      description: "Vie quotidienne, voyages, vacances et culture générale"
    }
  ]
};

// Student Path Questions (without level - will come from AI test)
const studentQuestions: Question[] = [
  {
    id: "educationLevel",
    title: "Quel est votre niveau d'études ?",
    description: "Nous adapterons le contenu à votre parcours scolaire",
    field: "educationLevel",
    options: [
      {
        value: "COLLEGE",
        label: "Collège",
        icon: <span className="text-2xl">📚</span>,
        description: "Classes de 6ème à 3ème"
      },
      {
        value: "LYCEE",
        label: "Lycée",
        icon: <span className="text-2xl">🎓</span>,
        description: "Classes de 2nde à Terminale"
      },
      {
        value: "UNIVERSITE",
        label: "Université / Études supérieures",
        icon: <span className="text-2xl">🏛️</span>,
        description: "Études post-bac"
      }
    ]
  },
  {
    id: "studentObjective",
    title: "Quel est votre objectif principal ?",
    description: "Nous personnaliserons les exercices en conséquence",
    field: "studentObjective",
    options: [
      {
        value: "EXAMS",
        label: "Réussir mes examens scolaires",
        icon: <GraduationCap className="w-8 h-8" />,
        description: "Brevet, Bac, partiels, concours"
      },
      {
        value: "TCF_DELF",
        label: "Préparation TCF/DELF",
        icon: <FileText className="w-8 h-8" />,
        description: "Certifications officielles"
      },
      {
        value: "SCIENTIFIC_VOCAB",
        label: "Vocabulaire scientifique",
        icon: <Brain className="w-8 h-8" />,
        description: "Maths, physique, SVT en français"
      },
      {
        value: "GENERAL",
        label: "Améliorer mon niveau général",
        icon: <BookOpen className="w-8 h-8" />,
        description: "Progression globale en français"
      }
    ]
  }
];

// Professional Path Questions (without level)
const professionalQuestions: Question[] = [
  {
    id: "sectorInterest",
    title: "Quel est votre secteur d'activité ?",
    description: "Nous utiliserons du vocabulaire spécialisé",
    field: "sectorInterest",
    options: [
      {
        value: "COMMERCE",
        label: "Entreprise",
        icon: <Briefcase className="w-8 h-8" />,
        description: "Ventes, marketing, négociation"
      },
      {
        value: "TOURISM",
        label: "Tourisme / Hôtellerie",
        icon: <Globe className="w-8 h-8" />,
        description: "Accueil, voyages, restauration"
      },
      {
        value: "MEDICAL",
        label: "Médical / Santé",
        icon: <Stethoscope className="w-8 h-8" />,
        description: "Soins, consultations, santé"
      },
      {
        value: "LEGAL",
        label: "Juridique / Administratif",
        icon: <Scale className="w-8 h-8" />,
        description: "Droit, procédures, documents"
      },
      {
        value: "AUTOMOTIVE",
        label: "Construction Automobile",
        icon: <Car className="w-8 h-8" />,
        description: "Industrie automobile, production, gestion"
      },
      {
        value: "CALL_CENTER",
        label: "Centre d'appel",
        icon: <Headphones className="w-8 h-8" />,
        description: "Accueil téléphonique, service client, télémarketing"
      },
      {
        value: "OTHER",
        label: "Autre secteur",
        icon: <Building className="w-8 h-8" />,
        description: "Un autre domaine professionnel"
      }
    ]
  },
  {
    id: "usageContext",
    title: "Dans quel contexte utilisez-vous le français ?",
    description: "Nous adapterons les scénarios de pratique",
    field: "usageContext",
    options: [
      {
        value: "MEETINGS",
        label: "Réunions et présentations",
        icon: <Users className="w-8 h-8" />,
        description: "Exposés, conférences, discussions"
      },
      {
        value: "EMAILS",
        label: "Emails et correspondance",
        icon: <Mail className="w-8 h-8" />,
        description: "Communication écrite professionnelle"
      },
      {
        value: "CLIENTS",
        label: "Accueil clients",
        icon: <UserCheck className="w-8 h-8" />,
        description: "Service client, vente, conseil"
      },
      {
        value: "GENERAL",
        label: "Usage général",
        icon: <MessageSquare className="w-8 h-8" />,
        description: "Un peu de tout"
      }
    ]
  }
];

// Call Center specific question (replaces usageContext when sectorInterest is CALL_CENTER)
const callCenterContextQuestion: Question = {
  id: "usageContext",
  title: "Quel type de centre d'appel ?",
  description: "Nous adapterons le vocabulaire à votre spécialité",
  field: "usageContext",
  options: [
    {
      value: "CALL_CENTER_SALES",
      label: "Ventes (émission)",
      icon: <PhoneOutgoing className="w-8 h-8" />,
      description: "Appels sortants, prospection, vente par téléphone"
    },
    {
      value: "CALL_CENTER_RECEPTION",
      label: "Réception (accueil)",
      icon: <PhoneIncoming className="w-8 h-8" />,
      description: "Appels entrants, assistance, réclamations"
    },
    {
      value: "CALL_CENTER_BOTH",
      label: "Les deux",
      icon: <PhoneCall className="w-8 h-8" />,
      description: "Ventes et réception"
    }
  ]
};

// Automotive (Car Manufacturing) specific question (replaces usageContext when sectorInterest is AUTOMOTIVE)
const automotiveRoleQuestion: Question = {
  id: "usageContext",
  title: "Quel est votre niveau dans l'industrie automobile ?",
  description: "Nous adapterons le vocabulaire et les scénarios à votre fonction",
  field: "usageContext",
  options: [
    {
      value: "AUTOMOTIVE_MANAGER",
      label: "Niveau Managérial / Administratif",
      icon: <UserCog className="w-8 h-8" />,
      description: "Réunions d'équipe, emails professionnels, KPI, gestion RH, communication inter-services"
    },
    {
      value: "AUTOMOTIVE_WORKER",
      label: "Niveau Opérationnel",
      icon: <Wrench className="w-8 h-8" />,
      description: "Français de survie technique : ordres simples, outils, fiches techniques, vie quotidienne à l'usine"
    }
  ]
};

// Professor Path Questions (without level)
const professorQuestions: Question[] = [
  {
    id: "teachingType",
    title: "Quel type d'enseignement exercez-vous ?",
    description: "Nous adapterons les ressources pédagogiques",
    field: "teachingType",
    options: [
      {
        value: "MATERNELLE",
        label: "Maternelle / Primaire",
        icon: <Baby className="w-8 h-8" />,
        description: "Enseignement aux jeunes enfants"
      },
      {
        value: "FRENCH_TEACHER",
        label: "Professeur de français",
        icon: <BookOpenCheck className="w-8 h-8" />,
        description: "FLE ou français langue maternelle"
      },
      {
        value: "MATH_TEACHER",
        label: "Professeur de mathématiques",
        icon: <span className="text-2xl">➗</span>,
        description: "Mathématiques enseignées en français"
      },
      {
        value: "PHYSICS_TEACHER",
        label: "Professeur de physique-chimie",
        icon: <span className="text-2xl">⚛️</span>,
        description: "Physique-chimie enseignée en français"
      },
      {
        value: "SVT_TEACHER",
        label: "Professeur de SVT",
        icon: <span className="text-2xl">🧬</span>,
        description: "Sciences de la Vie et de la Terre en français"
      }
    ]
  },
  {
    id: "teachingLevel",
    title: "À quel niveau enseignez-vous ?",
    description: "Pour adapter le niveau des ressources",
    field: "teachingLevel",
    options: [
      {
        value: "PRIMAIRE",
        label: "Primaire",
        icon: <span className="text-2xl">📚</span>,
        description: "CP à CM2"
      },
      {
        value: "COLLEGE",
        label: "Collège",
        icon: <span className="text-2xl">📖</span>,
        description: "6ème à 3ème"
      },
      {
        value: "LYCEE",
        label: "Lycée",
        icon: <span className="text-2xl">🎓</span>,
        description: "2nde à Terminale"
      },
      {
        value: "UNIVERSITE",
        label: "Université / Adultes",
        icon: <span className="text-2xl">🏛️</span>,
        description: "Enseignement supérieur ou formation continue"
      }
    ]
  },
  {
    id: "professorNeed",
    title: "Quel est votre besoin principal ?",
    description: "Nous personnaliserons votre expérience",
    field: "professorNeed",
    options: [
      {
        value: "EXERCISES",
        label: "Créer des exercices pédagogiques",
        icon: <FileText className="w-8 h-8" />,
        description: "Générer des quiz et activités pour mes élèves"
      },
      {
        value: "IMPROVE_FRENCH",
        label: "Améliorer mon français professionnel",
        icon: <BookOpen className="w-8 h-8" />,
        description: "Perfectionner ma maîtrise de la langue"
      },
      {
        value: "RESOURCES",
        label: "Ressources pour mes cours",
        icon: <GraduationCap className="w-8 h-8" />,
        description: "Trouver du contenu pour enrichir mes leçons"
      }
    ]
  }
];

// TCF has no additional questions - goes straight to level test

// ==================== ANSWERS INTERFACE ====================

interface Answers {
  profileType: string;
  // Student fields
  educationLevel: string;
  studentObjective: string;
  // Professional fields
  sectorInterest: string;
  usageContext: string;
  // Professor fields
  teachingType: string;
  teachingLevel: string;
  professorNeed: string;
  // Level from AI test
  currentLevel: string;
}

// ==================== RESUME AFTER REFRESH ====================

// A refresh used to throw away the whole test. The questions themselves are held by
// the server (GET level-test/current); only the answers given so far live here.
const PROFILE_PROGRESS_KEY = 'orientationProfileProgress';
const LEVEL_ANSWERS_KEY = 'orientationLevelAnswers';

const readStored = <T,>(key: string): T | null => {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null; // private mode / storage disabled: the test simply does not resume
  }
};

const writeStored = (key: string, value: unknown) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
};

const clearStored = (key: string) => {
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
};

// ==================== COMPONENT ====================

const OrientationTestScreens = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Main state — restored from this tab's storage so a refresh keeps the answers
  const [currentStep, setCurrentStep] = useState(
    () => readStored<{ step: number }>(PROFILE_PROGRESS_KEY)?.step ?? 0
  );
  const [isLoading, setIsLoading] = useState(true);
  const [answers, setAnswers] = useState<Answers>(() => readStored<{ answers: Answers }>(PROFILE_PROGRESS_KEY)?.answers ?? {
    profileType: "",
    educationLevel: "",
    studentObjective: "",
    sectorInterest: "",
    usageContext: "",
    teachingType: "",
    teachingLevel: "",
    professorNeed: "",
    currentLevel: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const hasCheckedStatusRef = useRef(false);

  // Level Test State
  const [showLevelTest, setShowLevelTest] = useState(false);
  const [levelTestQuestions, setLevelTestQuestions] = useState<LevelTestQuestion[]>([]);
  const [levelTestAnswers, setLevelTestAnswers] = useState<LevelTestAnswer[]>([]);
  const [currentLevelQuestion, setCurrentLevelQuestion] = useState(0);
  const [isLoadingLevelTest, setIsLoadingLevelTest] = useState(false);
  const [levelTestResult, setLevelTestResult] = useState<LevelTestResult | null>(null);
  const [isEvaluatingLevel, setIsEvaluatingLevel] = useState(false);
  const [levelSubmitFailed, setLevelSubmitFailed] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result, setResult] = useState<any | null>(() => {
    const savedResult = sessionStorage.getItem('orientationResult');
    if (savedResult) {
      try {
        return JSON.parse(savedResult);
      } catch {
        return null;
      }
    }
    return null;
  });

  // Get questions based on selected profile type (WITHOUT currentLevel question)
  const getQuestionsForPath = (): Question[] => {
    const pathQuestions = {
      STUDENT: studentQuestions,
      PROFESSIONAL: professionalQuestions,
      PROFESSOR: professorQuestions,
      TCF: [], // TCF goes straight to level test
      GENERAL_VOCAB: [] // General goes straight to level test
    };
    let questions = [profileTypeQuestion, ...(pathQuestions[answers.profileType as keyof typeof pathQuestions] || [])];

    // For CALL_CENTER, replace the usageContext question with call center-specific options
    if (answers.sectorInterest === "CALL_CENTER") {
      questions = questions.map(q => q.id === "usageContext" ? callCenterContextQuestion : q);
    }

    // For AUTOMOTIVE, replace the usageContext question with automotive role options
    if (answers.sectorInterest === "AUTOMOTIVE") {
      questions = questions.map(q => q.id === "usageContext" ? automotiveRoleQuestion : q);
    }

    return questions;
  };

  const questions = getQuestionsForPath();
  const totalQuestions = answers.profileType ? questions.length : 1;
  const currentQuestion = questions[currentStep];
  const progress = showLevelTest
    ? ((currentLevelQuestion + 1) / (levelTestQuestions.length || 1)) * 100
    : ((currentStep + 1) / totalQuestions) * 100;

  // Keep the profile answers for this tab: a refresh must not send the user back to question 1
  useEffect(() => {
    if (answers.profileType) {
      writeStored(PROFILE_PROGRESS_KEY, { answers, step: currentStep });
    }
  }, [answers, currentStep]);

  /**
   * Picks up the level test the server still holds for this user, replaying the
   * answers already given. Returns true when a test was resumed.
   */
  const resumeLevelTest = async (savedAnswers: Answers): Promise<boolean> => {
    // Without the profile answers we could not finish the orientation afterwards.
    if (!savedAnswers.profileType) {
      return false;
    }

    const response = await api.get('/orientation-test/level-test/current');
    const questions: LevelTestQuestion[] = Array.isArray(response.data) ? response.data : [];
    if (questions.length === 0) {
      // The correction may have committed before a refresh interrupted its response.
      if (readStored<Record<string, string>>(LEVEL_ANSWERS_KEY)) {
        const saved = await api.get('/orientation-test/level-test/result');
        if (saved.data?.determinedLevel) {
          setLevelTestResult(saved.data);
          return true;
        }
      }
      return false;
    }

    const stored = readStored<Record<string, string>>(LEVEL_ANSWERS_KEY) ?? {};
    const restored: LevelTestAnswer[] = [];
    for (const question of questions) {
      const answer = stored[question.questionId];
      if (answer === undefined) {
        break; // resume at the first unanswered question
      }
      restored.push({ questionId: question.questionId, userAnswer: answer });
    }

    setLevelTestQuestions(questions);
    setLevelTestAnswers(restored);
    setCurrentLevelQuestion(Math.min(restored.length, questions.length - 1));
    setShowLevelTest(true);

    if (restored.length === questions.length) {
      // Everything was answered: the refresh happened while the result was being computed.
      submitLevelTest(restored);
    } else {
      toast({
        title: "Reprise du test",
        description: `Vous reprenez à la question ${restored.length + 1} sur ${questions.length}`
      });
    }
    return true;
  };

  // Check status on mount
  useEffect(() => {
    const safetyTimeout = setTimeout(() => {
      if (isLoading) {
        console.log('⚠️ Safety timeout triggered - forcing test to display');
        setIsLoading(false);
      }
    }, 3000);

    if (hasCheckedStatusRef.current) {
      setIsLoading(false);
      clearTimeout(safetyTimeout);
      return;
    }
    hasCheckedStatusRef.current = true;

    if (result) {
      setIsLoading(false);
      clearTimeout(safetyTimeout);
      return;
    }

    const orientationCompleted = sessionStorage.getItem('orientationCompleted');
    if (orientationCompleted === 'true') {
      navigate(afterLevelTest(), { state: { fromOrientationTest: true }, replace: true });
      clearTimeout(safetyTimeout);
      return;
    }

    const checkStatus = async () => {
      try {
        const response = await api.get('/orientation-test/status');
        if (response.data.completed) {
          sessionStorage.setItem('orientationCompleted', 'true');
          clearStored(PROFILE_PROGRESS_KEY);
          clearStored(LEVEL_ANSWERS_KEY);
          navigate(afterLevelTest(), { state: { fromOrientationTest: true }, replace: true });
          return;
        }
        await resumeLevelTest(readStored<{ answers: Answers }>(PROFILE_PROGRESS_KEY)?.answers ?? answers);
      } catch (error) {
        console.error('Failed to check orientation status:', error);
      } finally {
        setIsLoading(false);
        clearTimeout(safetyTimeout);
      }
    };

    checkStatus();

    return () => clearTimeout(safetyTimeout);
  }, [navigate, result]);

  // Start the level test
  const startLevelTest = async () => {
    setIsLoadingLevelTest(true);
    try {
      const response = await api.get('/orientation-test/level-test/start');
      setLevelTestQuestions(response.data);
      setLevelTestAnswers([]);
      setCurrentLevelQuestion(0);
      setLevelSubmitFailed(false);
      clearStored(LEVEL_ANSWERS_KEY); // a new draw invalidates the answers kept for a resume
      setShowLevelTest(true);
      toast({
        title: "Test de niveau",
        description: `${response.data.length} questions pour évaluer votre niveau de français`
      });
    } catch (error: any) {
      console.error('Failed to start level test:', error);
      if (error.response?.status === 400) {
        try {
          const saved = await api.get('/orientation-test/level-test/result');
          if (saved.data?.determinedLevel) {
            setLevelTestResult(saved.data);
            toast({ title: 'Votre résultat', description: error.response?.data?.message });
            return;
          }
        } catch { /* retain the original start error */ }
      }
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de charger le test. Veuillez réessayer.",
        variant: "destructive"
      });
    } finally {
      setIsLoadingLevelTest(false);
    }
  };

  // Handle answer for level test question
  const handleLevelTestAnswer = (answer: string) => {
    const question = levelTestQuestions[currentLevelQuestion];

    const newAnswer: LevelTestAnswer = {
      questionId: question.questionId,
      userAnswer: answer
    };

    setLevelTestAnswers(prev => [...prev, newAnswer]);
    writeStored(LEVEL_ANSWERS_KEY, {
      ...(readStored<Record<string, string>>(LEVEL_ANSWERS_KEY) ?? {}),
      [question.questionId]: answer
    });

    if (currentLevelQuestion < levelTestQuestions.length - 1) {
      setCurrentLevelQuestion(prev => prev + 1);
    } else {
      // All questions answered, submit for evaluation
      submitLevelTest([...levelTestAnswers, newAnswer]);
    }
  };

  // Submit all level test answers at once
  const submitLevelTest = async (allAnswers: LevelTestAnswer[]) => {
    setIsEvaluatingLevel(true);
    setLevelSubmitFailed(false);
    try {
      const response = await api.post('/orientation-test/level-test/submit', {
        answers: allAnswers
      });

      setLevelTestResult(response.data);

      // Update the answers with the determined level
      setAnswers(prev => ({
        ...prev,
        currentLevel: response.data.internalLevel
      }));

      toast({
        title: "Test terminé !",
        description: `Votre niveau: ${response.data.determinedLevelLabel}`
      });
    } catch (error) {
      console.error('Failed to evaluate level test:', error);
      // Never invent a level: let the user retry with the same answers.
      setLevelSubmitFailed(true);
      toast({
        title: "Erreur",
        description: "L'évaluation n'a pas pu être enregistrée. Vérifiez votre connexion et réessayez.",
        variant: "destructive"
      });
    } finally {
      setIsEvaluatingLevel(false);
    }
  };

  // Continue after level test to complete orientation
  const completeOrientationAfterLevelTest = async () => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await api.post("/orientation-test/submit", answers);

      sessionStorage.setItem('orientationCompleted', 'true');
      sessionStorage.setItem('orientationResult', JSON.stringify(response.data));
      clearStored(PROFILE_PROGRESS_KEY);
      clearStored(LEVEL_ANSWERS_KEY);

      setResult(response.data);
      toast({
        title: "Test terminé !",
        description: "Votre profil d'apprentissage a été déterminé"
      });
    } catch (error) {
      console.error('Submit error:', error);
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite. Veuillez réessayer.",
        variant: "destructive"
      });
      isSubmittingRef.current = false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelect = (value: string) => {
    const field = currentQuestion.field;
    setAnswers(prev => ({
      ...prev,
      [field]: value
    }));

    // The usage-context options depend on the sector (call center, automotive…):
    // a context chosen for a previous sector must not survive a sector change.
    if (field === "sectorInterest" && value !== answers.sectorInterest) {
      setAnswers(prev => ({ ...prev, usageContext: "" }));
    }

    if (field === "profileType") {
      setAnswers(prev => ({
        ...prev,
        profileType: value,
        educationLevel: "",
        studentObjective: "",
        sectorInterest: "",
        usageContext: "",
        teachingType: "",
        teachingLevel: "",
        professorNeed: "",
        currentLevel: ""
      }));
    }
  };

  const handleNext = () => {
    if (isSubmitting || isSubmittingRef.current) {
      return;
    }

    const currentField = currentQuestion.field as keyof Answers;
    if (!answers[currentField]) {
      toast({
        title: "Sélection requise",
        description: "Veuillez choisir une option pour continuer",
        variant: "destructive"
      });
      return;
    }

    if (currentStep < questions.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Last question of the path - start level test
      startLevelTest();
    }
  };

  const handleBack = () => {
    if (showLevelTest) {
      if (currentLevelQuestion > 0 && !levelTestResult) {
        setCurrentLevelQuestion(prev => prev - 1);
        setLevelTestAnswers(prev => prev.slice(0, -1));
        const stored = readStored<Record<string, string>>(LEVEL_ANSWERS_KEY) ?? {};
        delete stored[levelTestQuestions[currentLevelQuestion - 1]?.questionId];
        writeStored(LEVEL_ANSWERS_KEY, stored);
      } else if (currentLevelQuestion === 0) {
        setShowLevelTest(false);
        setLevelTestQuestions([]);
        setLevelTestAnswers([]);
      }
    } else if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    } else {
      // First question: leave the test. App pages send learners back here until it is done, so go to the
      // public home page (its "My courses" button returns to the test).
      navigate("/");
    }
  };

  const handleContinue = () => {
    navigate(afterLevelTest(), { state: { fromOrientationTest: true }, replace: true });
  };

  // Loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Final result screen
  if (result) {
    return (
      <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl rounded-[32px] border-0 bg-white shadow-[0_24px_60px_-32px_rgba(29,42,58,.35)] ring-1 ring-black/5">
          <CardHeader className="text-center">
            <div className="mx-auto w-20 h-20 bg-[var(--mint-soft)] rounded-full flex items-center justify-center mb-4">
              <Check className="w-10 h-10 text-[var(--mint-ink)]" />
            </div>
            <CardTitle className="text-2xl">Félicitations !</CardTitle>
            <CardDescription>Votre profil d'apprentissage a été déterminé</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-[var(--ink)] rounded-2xl p-6 text-white text-center">
              <p className="text-sm opacity-90 mb-2">Votre profil</p>
              <h2 className="text-3xl font-bold mb-2">{result.learnerTypeLabel}</h2>
              <p className="text-sm opacity-90">{result.profileTypeLabel || result.learnerType}</p>
            </div>

            <p className="text-[var(--ink-soft)] text-center">
              {result.learnerTypeDescription}
            </p>

            <div className="bg-[var(--cream)] rounded-2xl p-4 space-y-3">
              <h4 className="font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[var(--brand)]" />
                Récapitulatif de vos choix
              </h4>
              <div className="grid gap-3">
                <div className="flex items-center justify-between py-2 border-b border-[var(--line)]">
                  <span className="text-[var(--ink-soft)] text-sm">Profil</span>
                  <span className="font-medium text-[var(--ink)]">{result.profileTypeLabel || answers.profileType}</span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-[var(--ink-soft)] text-sm">Niveau évalué</span>
                  <span className="font-medium text-[var(--ink)] flex items-center gap-2">
                    <Brain className="w-4 h-4 text-[var(--brand)]" />
                    {result.currentLevelLabel || answers.currentLevel}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[var(--brand-soft)] rounded-2xl p-4">
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Target className="w-5 h-5 text-[var(--brand)]" />
                Ce que cela signifie :
              </h4>
              <ul className="text-sm text-[var(--ink-soft)] space-y-1">
                <li>• Exercices adaptés à votre niveau réel</li>
                <li>• Quiz IA personnalisés selon votre profil</li>
                <li>• Progression optimisée pour vos besoins</li>
              </ul>
            </div>

            <Button
              onClick={handleContinue}
              className="w-full btn-press rounded-2xl bg-[var(--gold)] font-bold text-[var(--ink)] [--lip:var(--gold-deep)] hover:bg-[var(--gold)]"
            >
              Continuer vers le tableau de bord
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Level Test Result Screen (before submitting orientation)
  if (levelTestResult && !result) {
    return (
      <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl rounded-[32px] border-0 bg-white shadow-[0_24px_60px_-32px_rgba(29,42,58,.35)] ring-1 ring-black/5">
          <CardHeader className="text-center">
            <div className="mx-auto w-20 h-20 bg-[var(--ink)] rounded-full flex items-center justify-center mb-4">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl">Test de niveau terminé !</CardTitle>
            <CardDescription>Voici les résultats de votre évaluation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-[var(--mint)] rounded-2xl p-6 text-white text-center">
              <p className="text-sm opacity-90 mb-2">Votre niveau estimé (CECR)</p>
              <h2 className="text-4xl font-bold mb-2">{levelTestResult.determinedLevel}</h2>
              <p className="text-lg">{levelTestResult.determinedLevelLabel}</p>
            </div>

            <p className="text-[var(--ink-soft)] text-center">
              {levelTestResult.levelDescription}
            </p>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-[var(--brand-soft)] rounded-2xl p-4">
                <p className="text-2xl font-bold text-[var(--brand)]">{levelTestResult.correctAnswers}</p>
                <p className="text-sm text-[var(--ink-soft)]">Bonnes réponses</p>
              </div>
              <div className="bg-[var(--brand-soft)] rounded-2xl p-4">
                <p className="text-2xl font-bold text-[var(--brand)]">{levelTestResult.totalQuestions}</p>
                <p className="text-sm text-[var(--ink-soft)]">Questions</p>
              </div>
              <div className="bg-[var(--mint-soft)] rounded-2xl p-4">
                <p className="text-2xl font-bold text-[var(--mint-ink)]">{Math.round(levelTestResult.successPercentage)}%</p>
                <p className="text-sm text-[var(--ink-soft)]">Réussite</p>
              </div>
            </div>

            {levelTestResult.strengths && (
              <div className="bg-[var(--mint-soft)] rounded-2xl p-4">
                <h4 className="font-medium mb-2 text-[var(--mint-ink)]">✓ Points forts</h4>
                <p className="text-sm text-[var(--mint-ink)]">{levelTestResult.strengths}</p>
              </div>
            )}

            {levelTestResult.weaknesses && (
              <div className="bg-[var(--gold-soft)] rounded-2xl p-4">
                <h4 className="font-medium mb-2 text-[var(--gold-ink)]">⚡ À améliorer</h4>
                <p className="text-sm text-[var(--gold-ink)]">{levelTestResult.weaknesses}</p>
              </div>
            )}

            {levelTestResult.recommendations && (
              <div className="bg-[var(--brand-soft)] rounded-2xl p-4">
                <h4 className="font-medium mb-2 text-[var(--brand)]">💡 Recommandations</h4>
                <p className="text-sm text-[var(--ink)]">{levelTestResult.recommendations}</p>
              </div>
            )}

            {levelTestResult.review?.some(item => !item.correct) && (
              <details className="bg-[var(--cream)] rounded-2xl p-4">
                <summary className="font-medium cursor-pointer text-[var(--ink)]">
                  Voir la correction ({levelTestResult.review.filter(item => !item.correct).length} erreur(s))
                </summary>
                <ul className="mt-3 space-y-3">
                  {levelTestResult.review.filter(item => !item.correct).map((item, idx) => (
                    <li key={idx} className="text-sm border-b border-[var(--line)] pb-3 last:border-0">
                      <p className="text-[var(--ink)]">{item.questionText}</p>
                      <p className="text-[var(--coral-ink)] mt-1">
                        Votre réponse : {item.userAnswer?.trim() ? item.userAnswer : "Je ne sais pas"}
                      </p>
                      <p className="text-[var(--mint-ink)]">Bonne réponse : {item.correctAnswer}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <Button
              onClick={completeOrientationAfterLevelTest}
              disabled={isSubmitting}
              className="w-full btn-press rounded-2xl bg-[var(--gold)] font-bold text-[var(--ink)] [--lip:var(--gold-deep)] hover:bg-[var(--gold)]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                  Finalisation...
                </>
              ) : (
                <>
                  Continuer
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Level Test Question Screen
  if (showLevelTest && levelTestQuestions.length > 0 && !levelTestResult) {
    const question = levelTestQuestions[currentLevelQuestion];
    const levelProgress = ((currentLevelQuestion + 1) / levelTestQuestions.length) * 100;

    if (levelSubmitFailed && !isEvaluatingLevel) {
      return (
        <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl rounded-[32px] border-0 bg-white shadow-[0_24px_60px_-32px_rgba(29,42,58,.35)] ring-1 ring-black/5">
            <CardContent className="py-16 text-center space-y-6">
              <h2 className="text-2xl font-bold">L'évaluation n'a pas abouti</h2>
              <p className="text-[var(--ink-soft)]">
                Vos réponses sont conservées. Vérifiez votre connexion puis réessayez.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  onClick={() => submitLevelTest(levelTestAnswers)}
                  className="bg-[var(--ink)]"
                >
                  Réessayer l'envoi
                </Button>
                <Button variant="outline" onClick={startLevelTest}>
                  Recommencer le test
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (isEvaluatingLevel) {
      return (
        <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl rounded-[32px] border-0 bg-white shadow-[0_24px_60px_-32px_rgba(29,42,58,.35)] ring-1 ring-black/5">
            <CardContent className="py-16 text-center">
              <div className="mx-auto w-20 h-20 bg-[var(--ink)] rounded-full flex items-center justify-center mb-6 animate-pulse">
                <Brain className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Analyse en cours...</h2>
              <p className="text-[var(--ink-soft)] mb-6">Nous corrigeons vos réponses pour déterminer votre niveau</p>
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-[var(--brand)]" />
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl rounded-[32px] border-0 bg-white shadow-[0_24px_60px_-32px_rgba(29,42,58,.35)] ring-1 ring-black/5">
          <CardHeader>
            <div className="flex items-center gap-2 mb-4">
              <Brain className="w-5 h-5 text-[var(--brand)]" />
              <span className="text-sm text-[var(--ink-soft)]">
                Test de niveau - Question {currentLevelQuestion + 1} sur {levelTestQuestions.length}
              </span>
            </div>
            <Progress value={levelProgress} className="h-2 mb-6" />
            <CardDescription className="mb-2">
              Choisissez le mot qui complète correctement la phrase.
              <span className="block mt-1" dir="rtl" lang="ar">
                اختر الكلمة التي تكمل الجملة بشكل صحيح. إذا لم تكن متأكدًا، اضغط على «Je ne sais pas».
              </span>
            </CardDescription>
            <CardTitle className="text-xl md:text-2xl">{question.questionText}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3">
              {question.options.map((option, idx) => (
                <button
                  key={`${question.questionId}-${idx}`}
                  onClick={() => handleLevelTestAnswer(option)}
                  className="p-4 rounded-2xl border-2 border-[var(--line)] hover:border-[var(--gold)] hover:bg-[var(--gold-soft)] transition-all text-left"
                >
                  <span className="font-medium">{String.fromCharCode(65 + idx)}.</span> {option}
                </button>
              ))}
              <button
                onClick={() => handleLevelTestAnswer("")}
                className="p-3 rounded-2xl border-2 border-dashed border-[var(--line)] text-[var(--ink-soft)] hover:bg-[var(--cream)] transition-all text-center text-sm"
              >
                Je ne sais pas
              </button>
            </div>

            <div className="flex justify-between pt-6">
              <Button
                variant="outline"
                onClick={handleBack}
              >
                <ArrowLeft className="mr-2 w-4 h-4" />
                Retour
              </Button>
              <span className="text-sm text-[var(--ink-soft)] self-center">
                {Math.round(levelProgress)}% complété
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Loading level test screen
  if (isLoadingLevelTest) {
    return (
      <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl rounded-[32px] border-0 bg-white shadow-[0_24px_60px_-32px_rgba(29,42,58,.35)] ring-1 ring-black/5">
          <CardContent className="py-16 text-center">
            <div className="mx-auto w-20 h-20 bg-[var(--ink)] rounded-full flex items-center justify-center mb-6">
              <Brain className="w-10 h-10 text-white animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold mb-4">Préparation du test de niveau</h2>
            <p className="text-[var(--ink-soft)] mb-6">Préparation de vos questions...</p>
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-[var(--brand)]" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main orientation question screen
  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl rounded-[32px] border-0 bg-white shadow-[0_24px_60px_-32px_rgba(29,42,58,.35)] ring-1 ring-black/5">
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-[var(--ink-soft)]">
              Question {currentStep + 1} sur {totalQuestions}
            </span>
            <span className="text-sm font-medium text-[var(--brand)]">
              {Math.round(progress)}%
            </span>
          </div>
          <Progress value={progress} className="h-2 mb-6" />
          <CardTitle className="text-xl md:text-2xl">{currentQuestion.title}</CardTitle>
          <CardDescription>{currentQuestion.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={`grid gap-3 ${currentQuestion.options.length <= 3 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
            {currentQuestion.options.map((option) => {
              const isSelected = answers[currentQuestion.field as keyof Answers] === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => handleSelect(option.value)}
                  className={`p-4 rounded-2xl border-2 transition-all text-left relative ${isSelected
                    ? "border-[var(--gold)] bg-[var(--gold-soft)] shadow-none"
                    : "border-[var(--line)] hover:border-[var(--gold)] hover:bg-[var(--cream)]"
                    }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 ${isSelected ? "text-[var(--brand)]" : "text-[var(--ink-soft)]"}`}>
                      {option.icon}
                    </div>
                    <div>
                      <h3 className={`font-medium ${isSelected ? "text-[var(--ink)]" : "text-[var(--ink)]"}`}>
                        {option.label}
                      </h3>
                      <p className="text-sm text-[var(--ink-soft)] mt-1">{option.description}</p>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="absolute top-2 right-2">
                      <Check className="w-5 h-5 text-[var(--gold-deep)]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={handleBack}
            >
              <ArrowLeft className="mr-2 w-4 h-4" />
              Retour
            </Button>
            <Button
              onClick={handleNext}
              disabled={isSubmitting}
              className="btn-press rounded-2xl bg-[var(--gold)] font-bold text-[var(--ink)] [--lip:var(--gold-deep)] hover:bg-[var(--gold)]"
            >
              {currentStep === questions.length - 1 ? (
                <>
                  <Brain className="mr-2 w-4 h-4" />
                  Passer le test de niveau
                </>
              ) : (
                <>
                  Suivant
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

/** The test is in French: lay it out left to right (the app's global stylesheet sets right to left). */
const OrientationTest = () => {
  useBrandBody();
  return (
    <div dir="ltr">
      <OrientationTestScreens />
    </div>
  );
};

export default OrientationTest;
