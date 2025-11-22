import fs from 'fs';
import { db } from '../config/database';
import { books, questions, chapters, topics } from '../models/schema';
import { eq } from 'drizzle-orm';

export interface ParsedChapter {
  chapterNumber: number;
  name: string;
}

export interface ParsedTopic {
  topicNumber: number;
  name: string;
  chapterNumber: number; // To associate with chapter
}

export interface ParsedQuestion {
  questionText: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  correctAnswer: string;
  explanation?: string;
  subject: 'physics' | 'chemistry' | 'biology';
  topic: string;
  subtopic?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  examYear?: number; // Year extracted from [NEET (Sep.) 2020] etc.
  examType?: string; // "NEET" or "CBSE AIPMT"
  chapterNumber?: number; // Chapter number for linking
  topicNumber?: number; // Topic number for linking
}

/**
 * PDF Parser Service
 * Handles extraction of questions from PDF files
 */
export class PDFParserService {
  /**
   * Parse PDF and extract questions
   * This is a simplified version - in production you'd use AI/ML for better extraction
   */
  static async parsePDF(filePath: string): Promise<string> {
    try {
      const dataBuffer = fs.readFileSync(filePath);
      // Use pdf-parse v1.x simple API
      const pdfParse = require('pdf-parse');
      const data = await pdfParse(dataBuffer);
      return data.text;
    } catch (error: any) {
      throw new Error(`Failed to parse PDF: ${error.message}`);
    }
  }

  /**
   * Extract chapters from PDF text
   * Chapters in Arihant NEET books are formatted like: "01\nUnits and Measurements"
   * Looking for chapter titles that appear as major headings (title case, standalone)
   */
  static extractChapters(pdfText: string): ParsedChapter[] {
    const chapters: ParsedChapter[] = [];

    // Known Physics chapters in NEET (Arihant book structure)
    const knownChapters = [
      { num: 1, name: 'Units and Measurements' },
      { num: 2, name: 'Motion in a Straight Line' },
      { num: 3, name: 'Motion in a Plane' },
      { num: 4, name: 'Laws of Motion' },
      { num: 5, name: 'Work, Energy and Power' },
      { num: 6, name: 'System of Particles and Rotational Motion' },
      { num: 7, name: 'Gravitation' },
      { num: 8, name: 'Mechanical Properties of Solids' },
      { num: 9, name: 'Mechanical Properties of Fluids' },
      { num: 10, name: 'Thermal Properties of Matter' },
      { num: 11, name: 'Thermodynamics' },
      { num: 12, name: 'Kinetic Theory' },
      { num: 13, name: 'Oscillations' },
      { num: 14, name: 'Waves' },
      { num: 15, name: 'Electric Charges and Fields' },
      { num: 16, name: 'Electrostatic Potential and Capacitance' },
      { num: 17, name: 'Current Electricity' },
      { num: 18, name: 'Moving Charges and Magnetism' },
      { num: 19, name: 'Magnetism and Matter' },
      { num: 20, name: 'Electromagnetic Induction' },
      { num: 21, name: 'Alternating Current' },
      { num: 22, name: 'Electromagnetic Waves' },
      { num: 23, name: 'Ray Optics and Optical Instruments' },
      { num: 24, name: 'Wave Optics' },
      { num: 25, name: 'Dual Nature of Radiation and Matter' },
      { num: 26, name: 'Atoms' },
      { num: 27, name: 'Nuclei' },
      { num: 28, name: 'Semiconductor Electronics' },
      { num: 29, name: 'Communication Systems' },
    ];

    // Check which chapters are present in the PDF
    for (const knownChapter of knownChapters) {
      // Look for chapter name in text (case insensitive)
      const chapterRegex = new RegExp(
        knownChapter.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      );
      if (chapterRegex.test(pdfText)) {
        chapters.push({
          chapterNumber: knownChapter.num,
          name: knownChapter.name,
        });
      }
    }

    // Sort by chapter number
    chapters.sort((a, b) => a.chapterNumber - b.chapterNumber);

    console.log(`📚 Found ${chapters.length} chapters`);
    if (chapters.length > 0) {
      console.log(
        '   Chapters:',
        chapters
          .slice(0, 10)
          .map((c) => `${c.chapterNumber}. ${c.name}`)
          .join(', ')
      );
    }

    return chapters;
  }

  /**
   * Extract topics from PDF text
   * Topics are formatted like: "TOPIC 1\nUnits" or "TOPIC 2\nErrors in Measurement and Significant Figure"
   */
  static extractTopics(pdfText: string, chapters: ParsedChapter[]): ParsedTopic[] {
    const topics: ParsedTopic[] = [];

    // Pattern to match topic headings - "TOPIC X" followed by the topic name on next line
    // The topic name ends before a question number (01, 02, etc.) or another TOPIC
    const topicPattern =
      /TOPIC\s+(\d+)\s*\n\s*([A-Z][A-Za-z\s,\-]+?)(?=\s*\n\s*(?:\d{2}\s|TOPIC|$))/gi;

    let match;
    let currentChapter = 1;

    // Find each chapter's position in text to associate topics with chapters
    const chapterPositions: { chapter: number; position: number }[] = [];
    for (const chapter of chapters) {
      // Look for the chapter name in the text
      const regex = new RegExp(chapter.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const chapterMatch = regex.exec(pdfText);
      if (chapterMatch) {
        chapterPositions.push({
          chapter: chapter.chapterNumber,
          position: chapterMatch.index,
        });
      }
    }

    // Sort chapter positions
    chapterPositions.sort((a, b) => a.position - b.position);

    while ((match = topicPattern.exec(pdfText)) !== null) {
      const topicNum = parseInt(match[1], 10);
      let topicName = match[2].trim();

      // Clean up topic name - remove trailing numbers/question content and newlines
      topicName = topicName
        .replace(/\s+\d{2}\s*$/, '')
        .replace(/\n/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      // Validate: topic name should be reasonable length and not contain question markers
      if (
        topicName.length >= 3 &&
        topicName.length < 80 &&
        !topicName.includes('(a)') &&
        !topicName.includes('Ans.') &&
        !topicName.includes('[NEET') &&
        !topicName.includes('[CBSE')
      ) {
        // Find which chapter this topic belongs to based on position
        const topicPosition = match.index;
        currentChapter = chapters.length > 0 ? chapters[0].chapterNumber : 1;
        for (const cp of chapterPositions) {
          if (topicPosition > cp.position) {
            currentChapter = cp.chapter;
          }
        }

        // Avoid duplicates
        if (!topics.find((t) => t.chapterNumber === currentChapter && t.topicNumber === topicNum)) {
          topics.push({
            topicNumber: topicNum,
            name: topicName,
            chapterNumber: currentChapter,
          });
        }
      }
    }

    // Sort by chapter and topic number
    topics.sort((a, b) => {
      if (a.chapterNumber !== b.chapterNumber) {
        return a.chapterNumber - b.chapterNumber;
      }
      return a.topicNumber - b.topicNumber;
    });

    console.log(`📖 Found ${topics.length} topics`);
    if (topics.length > 0) {
      console.log(
        '   Topics:',
        topics
          .slice(0, 10)
          .map((t) => `Ch${t.chapterNumber}-T${t.topicNumber}: ${t.name}`)
          .join('; ')
      );
    }

    return topics;
  }

  /**
   * Extract year and exam type from exam marker
   * E.g., "[NEET (Sep.) 2020]" → { year: 2020, type: "NEET" }
   * E.g., "[CBSE AIPMT 2003]" → { year: 2003, type: "CBSE AIPMT" }
   */
  static extractExamInfo(marker: string): { year?: number; type?: string } {
    // Extract year (4 digits)
    const yearMatch = marker.match(/(\d{4})/);
    const year = yearMatch ? parseInt(yearMatch[1], 10) : undefined;

    // Extract exam type
    let type: string | undefined;
    if (marker.includes('CBSE AIPMT')) {
      type = 'CBSE AIPMT';
    } else if (marker.includes('NEET')) {
      type = 'NEET';
    }

    return { year, type };
  }

  /**
   * Extract questions from parsed PDF text
   * Uses advanced pattern matching to identify NEET-style MCQ questions
   */
  static async extractQuestions(
    pdfText: string,
    subject: 'physics' | 'chemistry' | 'biology'
  ): Promise<ParsedQuestion[]> {
    console.log(`📄 PDF contains ${pdfText.length} characters`);
    console.log(`🔍 Extracting ${subject} questions...`);

    const questions: ParsedQuestion[] = [];

    // Clean up the text - remove extra whitespace and normalize line breaks
    const cleanText = pdfText
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    // NEW APPROACH: Split by question boundaries first
    // Each question starts with \d{2} and ends with Ans.\([a-d]\)
    console.log('🔍 Using improved multi-pattern extraction...');

    // Pattern 1: Most permissive - match everything between question number and answer
    // This handles parentheses in text, multi-line options, etc.
    // Now also captures the exam marker [NEET...] or [CBSE AIPMT...]
    const patternV2 =
      /(\d{2})([\s\S]{20,2000}?)(\[(?:NEET|CBSE\s+AIPMT)[^\]]+\])([\s\S]{50,2000}?)\(a\)([\s\S]{5,500}?)\(b\)([\s\S]{5,500}?)\(c\)([\s\S]{5,500}?)\(d\)([\s\S]{5,500}?)Ans\.\(([a-d])\)/gi;

    let match: RegExpExecArray | null;
    let matchCount = 0;

    console.log('🔍 Pattern V2: Permissive multi-line matching...');
    while ((match = patternV2.exec(cleanText)) !== null) {
      const [, , beforeMarker, examMarker, , optA, optB, optC, optD, answer] = match;

      // Build question text from before marker part only (after marker is usually continuation/explanation)
      // Clean the question text - remove the exam marker from being part of question text
      const questionText = beforeMarker.trim();

      if (questionText && optA && optB && optC && optD && answer) {
        // Clean up: remove excessive whitespace, newlines
        const cleanQ = questionText.replace(/\s+/g, ' ').trim();
        const cleanA = optA.replace(/\s+/g, ' ').trim();
        const cleanB = optB.replace(/\s+/g, ' ').trim();
        const cleanC = optC.replace(/\s+/g, ' ').trim();
        const cleanD = optD.replace(/\s+/g, ' ').trim();

        // Extract year and exam type from marker
        const examInfo = this.extractExamInfo(examMarker);

        // Validate: options shouldn't be too long (likely captured too much)
        if (
          cleanA.length < 300 &&
          cleanB.length < 300 &&
          cleanC.length < 300 &&
          cleanD.length < 300
        ) {
          questions.push({
            questionText: cleanQ.substring(0, 1000), // Limit question length
            optionA: cleanA,
            optionB: cleanB,
            optionC: cleanC,
            optionD: cleanD,
            correctAnswer: answer.toUpperCase(),
            subject,
            topic: '',
            difficulty: 'medium',
            examYear: examInfo.year,
            examType: examInfo.type,
          });
          matchCount++;
        }
      }
    }

    console.log(`✅ Pattern V2: Found ${matchCount} questions`);

    // Pattern 2: Tighter pattern for questions with cleaner formatting
    if (questions.length < 1000) {
      console.log('🔍 Pattern V2b: Tighter formatting...');
      const patternV2b =
        /(\d{2})([^\[]{10,300})(\[(?:NEET|CBSE\s+AIPMT)[^\]]+\])([^\(]{0,200})\(a\)([^\(]{3,200}?)\(b\)([^\(]{3,200}?)\(c\)([^\(]{3,200}?)\(d\)([^\(]{3,200}?)Ans\.\(([a-d])\)/gi;

      patternV2b.lastIndex = 0;
      let extraMatches = 0;
      const seenQuestions = new Set(questions.map((q) => q.questionText.substring(0, 50)));

      while ((match = patternV2b.exec(cleanText)) !== null) {
        const [, , beforeMarker, examMarker, , optA, optB, optC, optD, answer] = match;

        const questionText = beforeMarker.trim().replace(/\s+/g, ' ');
        const qSignature = questionText.substring(0, 50);

        // Skip if we already have this question
        if (seenQuestions.has(qSignature)) continue;

        if (questionText && optA && optB && optC && optD && answer) {
          const cleanA = optA.replace(/\s+/g, ' ').trim();
          const cleanB = optB.replace(/\s+/g, ' ').trim();
          const cleanC = optC.replace(/\s+/g, ' ').trim();
          const cleanD = optD.replace(/\s+/g, ' ').trim();

          // Extract year and exam type from marker
          const examInfo = this.extractExamInfo(examMarker);

          questions.push({
            questionText: questionText.substring(0, 1000),
            optionA: cleanA,
            optionB: cleanB,
            optionC: cleanC,
            optionD: cleanD,
            correctAnswer: answer.toUpperCase(),
            subject,
            topic: '',
            difficulty: 'medium',
            examYear: examInfo.year,
            examType: examInfo.type,
          });
          seenQuestions.add(qSignature);
          extraMatches++;
        }
      }

      console.log(`✅ Pattern V2b: Found ${extraMatches} additional questions`);
    }

    // Pattern 3: Handle cases where options are on separate lines
    if (questions.length < 1000) {
      console.log('🔍 Pattern V3: Separate line options...');
      const patternV3 =
        /(\d{2})[\s\S]{10,300}?\[(?:NEET|CBSE\s+AIPMT)[^\]]+\][\s\S]{0,200}?\(a\)[^\n]{5,200}\n[^\(]{0,50}\(b\)[^\n]{5,200}\n[^\(]{0,50}\(c\)[^\n]{5,200}\n[^\(]{0,50}\(d\)[^\n]{5,200}[\s\n]{0,50}Ans\.\(([a-d])\)/gi;

      patternV3.lastIndex = 0;
      let extraMatches3 = 0;
      const seenQuestions = new Set(questions.map((q) => q.questionText.substring(0, 50)));

      while ((match = patternV3.exec(cleanText)) !== null) {
        const fullMatch = match[0];

        // Extract components more carefully
        const qMatch = fullMatch.match(/(\d{2})([\s\S]+?)(\[(?:NEET|CBSE\s+AIPMT)[^\]]+\])/);
        const optionsMatch = fullMatch.match(
          /\(a\)([^\n]+)\n[^\(]{0,50}\(b\)([^\n]+)\n[^\(]{0,50}\(c\)([^\n]+)\n[^\(]{0,50}\(d\)([^\n]+)/
        );
        const answerMatch = fullMatch.match(/Ans\.\(([a-d])\)/i);

        if (qMatch && optionsMatch && answerMatch) {
          const questionText = qMatch[2].trim().replace(/\s+/g, ' ');
          const examMarker = qMatch[3];
          const qSignature = questionText.substring(0, 50);

          if (seenQuestions.has(qSignature)) continue;

          const [, optA, optB, optC, optD] = optionsMatch;
          const answer = answerMatch[1];

          // Extract year and exam type from marker
          const examInfo = this.extractExamInfo(examMarker);

          if (questionText && optA && optB && optC && optD) {
            questions.push({
              questionText: questionText.substring(0, 1000),
              optionA: optA.trim().replace(/\s+/g, ' '),
              optionB: optB.trim().replace(/\s+/g, ' '),
              optionC: optC.trim().replace(/\s+/g, ' '),
              optionD: optD.trim().replace(/\s+/g, ' '),
              correctAnswer: answer.toUpperCase(),
              subject,
              topic: '',
              difficulty: 'medium',
              examYear: examInfo.year,
              examType: examInfo.type,
            });
            seenQuestions.add(qSignature);
            extraMatches3++;
          }
        }
      }

      console.log(`✅ Pattern V3: Found ${extraMatches3} additional questions`);
    }

    // Pattern V4: Ultra-aggressive - split by "Ans.(x)" and work backwards
    if (questions.length < 1200) {
      console.log('🔍 Pattern V4: Ultra-aggressive backward search...');
      const patternV4 =
        /(\d{2})[\s\S]{5,1500}?\(a\)[\s\S]{3,400}?\(b\)[\s\S]{3,400}?\(c\)[\s\S]{3,400}?\(d\)[\s\S]{3,400}?Ans\.\(([a-d])\)/gi;

      patternV4.lastIndex = 0;
      let extraMatches4 = 0;
      const seenQuestions = new Set(questions.map((q) => q.questionText.substring(0, 50)));

      while ((match = patternV4.exec(cleanText)) !== null) {
        const fullMatch = match[0];

        // Try to extract components
        const answer = match[2];

        // Find the [NEET] or [CBSE AIPMT] marker
        const markerMatch = fullMatch.match(/\[(?:NEET|CBSE\s+AIPMT)[^\]]+\]/);

        // Extract options more carefully
        const optAMatch = fullMatch.match(/\(a\)([\s\S]{3,400}?)\(b\)/);
        const optBMatch = fullMatch.match(/\(b\)([\s\S]{3,400}?)\(c\)/);
        const optCMatch = fullMatch.match(/\(c\)([\s\S]{3,400}?)\(d\)/);
        const optDMatch = fullMatch.match(/\(d\)([\s\S]{3,400}?)Ans\./);

        if (optAMatch && optBMatch && optCMatch && optDMatch) {
          // Extract question text (everything before first marker or option (a))
          let questionText = '';
          if (markerMatch) {
            const markerIndex = fullMatch.indexOf(markerMatch[0]);
            // Question text is before the marker (without the exam marker)
            questionText = fullMatch.substring(2, markerIndex); // Remove question number, exclude marker
          } else {
            // No marker found, take text before (a)
            const optAIndex = fullMatch.indexOf('(a)');
            questionText = fullMatch.substring(2, optAIndex);
          }

          questionText = questionText.trim().replace(/\s+/g, ' ');
          const qSignature = questionText.substring(0, 50);

          if (seenQuestions.has(qSignature)) continue;
          if (questionText.length < 10) continue; // Too short

          const optA = optAMatch[1].trim().replace(/\s+/g, ' ');
          const optB = optBMatch[1].trim().replace(/\s+/g, ' ');
          const optC = optCMatch[1].trim().replace(/\s+/g, ' ');
          const optD = optDMatch[1].trim().replace(/\s+/g, ' ');

          // Extract year and exam type from marker if found
          const examInfo = markerMatch
            ? this.extractExamInfo(markerMatch[0])
            : { year: undefined, type: undefined };

          // Validate option lengths
          if (
            optA.length > 0 &&
            optA.length < 300 &&
            optB.length > 0 &&
            optB.length < 300 &&
            optC.length > 0 &&
            optC.length < 300 &&
            optD.length > 0 &&
            optD.length < 300
          ) {
            questions.push({
              questionText: questionText.substring(0, 1000),
              optionA: optA,
              optionB: optB,
              optionC: optC,
              optionD: optD,
              correctAnswer: answer.toUpperCase(),
              subject,
              topic: '',
              difficulty: 'medium',
              examYear: examInfo.year,
              examType: examInfo.type,
            });
            seenQuestions.add(qSignature);
            extraMatches4++;
          }
        }
      }

      console.log(`✅ Pattern V4: Found ${extraMatches4} additional questions`);
    }

    console.log(`\n✅ TOTAL EXTRACTED: ${questions.length} questions`);
    console.log(`📊 Success rate: ${((questions.length / 1617) * 100).toFixed(1)}%\n`);

    // If we found questions, return them
    if (questions.length > 0) {
      return questions;
    }

    // Fallback to original patterns if new patterns found nothing
    console.log('⚠️  New patterns found nothing, trying fallback patterns...');

    // Pattern 1: Standard format - Q. 1. Question text \n (A) option \n (B) option etc.
    const pattern1 =
      /(?:Q\.?\s*)?(\d+)[\s.:)]+(.+?)(?:\n|\r\n)\s*(?:\(?\s*A\s*\)?[.:]?\s*)(.+?)(?:\n|\r\n)\s*(?:\(?\s*B\s*\)?[.:]?\s*)(.+?)(?:\n|\r\n)\s*(?:\(?\s*C\s*\)?[.:]?\s*)(.+?)(?:\n|\r\n)\s*(?:\(?\s*D\s*\)?[.:]?\s*)(.+?)(?:\n|\r\n)\s*(?:Answer|Ans|Correct Answer)?[:\s]*(?:\(?\s*([A-Da-d])\s*\)?)/gi;

    // Pattern 2: Format with numbered options - 1) Question \n 1) option \n 2) option etc.
    const pattern2 =
      /(\d+)\.\s*(.+?)(?:\n|\r\n)\s*(?:1\)|a\)|\(a\))(.+?)(?:\n|\r\n)\s*(?:2\)|b\)|\(b\))(.+?)(?:\n|\r\n)\s*(?:3\)|c\)|\(c\))(.+?)(?:\n|\r\n)\s*(?:4\)|d\)|\(d\))(.+?)(?:\n|\r\n)\s*(?:Answer|Ans)?[:\s]*(?:\(?\s*([A-Da-d1-4])\s*\)?)/gi;

    // Pattern 3: Compact format - Q1. Question text (A) opt (B) opt (C) opt (D) opt Ans: A
    const pattern3 =
      /Q\.?\s*(\d+)[\s.:)]+(.+?)\s*\(?\s*A\s*\)?[.:]?\s*(.+?)\s*\(?\s*B\s*\)?[.:]?\s*(.+?)\s*\(?\s*C\s*\)?[.:]?\s*(.+?)\s*\(?\s*D\s*\)?[.:]?\s*(.+?)\s*(?:Answer|Ans|Correct)?[:\s]*\(?\s*([A-Da-d])\s*\)?/gi;

    // Pattern 4: Specific format from user - Q. 1: Question \n A) opt \n B) opt etc.
    const pattern4 =
      /Q\.\s*(\d+)[:.]\s*(.+?)\n\s*(?:A|a)[).]?\s*(.+?)\n\s*(?:B|b)[).]?\s*(.+?)\n\s*(?:C|c)[).]?\s*(.+?)\n\s*(?:D|d)[).]?\s*(.+?)\n\s*(?:Answer|Ans)[:.]\s*([A-D])/gim;

    // Try pattern 1
    while ((match = pattern1.exec(cleanText)) !== null) {
      const [, , questionText, optA, optB, optC, optD, answer] = match;

      if (questionText && optA && optB && optC && optD && answer) {
        questions.push({
          questionText: questionText.trim(),
          optionA: optA.trim(),
          optionB: optB.trim(),
          optionC: optC.trim(),
          optionD: optD.trim(),
          correctAnswer: answer.toUpperCase(),
          subject,
          topic: '', // Will be set from form input
          difficulty: 'medium',
        });
      }
    }

    // Try pattern 2 if pattern 1 didn't find anything
    if (questions.length === 0) {
      while ((match = pattern2.exec(cleanText)) !== null) {
        const [, , questionText, optA, optB, optC, optD, answer] = match;

        if (questionText && optA && optB && optC && optD && answer) {
          // Convert numeric answer (1-4) to letter (A-D)
          let correctAnswer = answer.toUpperCase();
          if (['1', '2', '3', '4'].includes(correctAnswer)) {
            correctAnswer = String.fromCharCode(64 + parseInt(correctAnswer)); // 1->A, 2->B, etc.
          }

          questions.push({
            questionText: questionText.trim(),
            optionA: optA.trim(),
            optionB: optB.trim(),
            optionC: optC.trim(),
            optionD: optD.trim(),
            correctAnswer,
            subject,
            topic: '',
            difficulty: 'medium',
          });
        }
      }
    }

    // Try pattern 3 if still no questions found
    if (questions.length === 0) {
      while ((match = pattern3.exec(cleanText)) !== null) {
        const [, , questionText, optA, optB, optC, optD, answer] = match;

        if (questionText && optA && optB && optC && optD && answer) {
          questions.push({
            questionText: questionText.trim(),
            optionA: optA.trim(),
            optionB: optB.trim(),
            optionC: optC.trim(),
            optionD: optD.trim(),
            correctAnswer: answer.toUpperCase(),
            subject,
            topic: '',
            difficulty: 'medium',
          });
        }
      }
    }

    // Try pattern 4 if still no questions found
    if (questions.length === 0) {
      while ((match = pattern4.exec(cleanText)) !== null) {
        const [, , questionText, optA, optB, optC, optD, answer] = match;

        if (questionText && optA && optB && optC && optD && answer) {
          questions.push({
            questionText: questionText.trim(),
            optionA: optA.trim(),
            optionB: optB.trim(),
            optionC: optC.trim(),
            optionD: optD.trim(),
            correctAnswer: answer.toUpperCase(),
            subject,
            topic: '',
            difficulty: 'medium',
          });
        }
      }
    }

    console.log(`✅ Found ${questions.length} questions using pattern matching`);

    // Log first question as sample if any found
    if (questions.length > 0) {
      console.log('📝 Sample question:', {
        text: questions[0].questionText.substring(0, 100) + '...',
        options: [questions[0].optionA?.substring(0, 30), questions[0].optionB?.substring(0, 30)],
        answer: questions[0].correctAnswer,
      });
    }

    return questions;
  }

  /**
   * Process uploaded PDF book and extract questions
   * This runs asynchronously in the background
   */
  static async processBook(bookId: string): Promise<void> {
    try {
      // Get book details
      const [book] = await db.select().from(books).where(eq(books.id, bookId)).limit(1);

      if (!book) {
        throw new Error('Book not found');
      }

      // Update status to processing
      await db
        .update(books)
        .set({
          uploadStatus: 'processing',
          processingStartedAt: new Date(),
        })
        .where(eq(books.id, bookId));

      // Parse PDF
      console.log(`📚 Processing book: ${book.title}`);
      const pdfText = await this.parsePDF(book.filePath);
      const subject = book.subject || 'physics';

      // Step 1: Extract chapters and save to database
      console.log('📚 Extracting chapters...');
      const parsedChapters = this.extractChapters(pdfText);
      const chapterIdMap: Map<number, string> = new Map(); // chapterNumber -> dbId

      for (const chapter of parsedChapters) {
        const [insertedChapter] = await db
          .insert(chapters)
          .values({
            bookId: bookId,
            chapterNumber: chapter.chapterNumber,
            name: chapter.name,
            subject: subject,
          })
          .returning({ id: chapters.id });

        chapterIdMap.set(chapter.chapterNumber, insertedChapter.id);
      }
      console.log(`✅ Saved ${parsedChapters.length} chapters`);

      // Step 2: Extract topics and save to database
      console.log('📖 Extracting topics...');
      const parsedTopics = this.extractTopics(pdfText, parsedChapters);
      const topicIdMap: Map<string, string> = new Map(); // "chapterNum-topicNum" -> dbId

      for (const topic of parsedTopics) {
        const chapterId = chapterIdMap.get(topic.chapterNumber);
        if (chapterId) {
          const [insertedTopic] = await db
            .insert(topics)
            .values({
              chapterId: chapterId,
              topicNumber: topic.topicNumber,
              name: topic.name,
            })
            .returning({ id: topics.id });

          topicIdMap.set(`${topic.chapterNumber}-${topic.topicNumber}`, insertedTopic.id);
        }
      }
      console.log(`✅ Saved ${parsedTopics.length} topics`);

      // Step 3: Extract questions
      console.log('📋 Extracting questions...');
      const parsedQuestions = await this.extractQuestions(pdfText, subject);

      // Save questions to database with examYear, examType, and topic references
      let savedCount = 0;
      for (const q of parsedQuestions) {
        // For now, we'll link to the first chapter/topic if available
        // In future, we could determine which chapter/topic each question belongs to by its position
        const firstChapterId =
          parsedChapters.length > 0 ? chapterIdMap.get(parsedChapters[0].chapterNumber) : undefined;
        const firstTopicId =
          parsedTopics.length > 0
            ? topicIdMap.get(`${parsedTopics[0].chapterNumber}-${parsedTopics[0].topicNumber}`)
            : undefined;

        await db.insert(questions).values({
          bookId: bookId,
          chapterId: firstChapterId,
          topicId: firstTopicId,
          subject: q.subject,
          topic: q.topic || (parsedTopics.length > 0 ? parsedTopics[0].name : ''),
          subtopic: q.subtopic,
          questionText: q.questionText,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          difficulty: q.difficulty || 'medium',
          questionNumber: savedCount + 1,
          questionType: 'single_correct',
          marksPositive: '4.00',
          marksNegative: '1.00',
          examYear: q.examYear,
          examType: q.examType,
        });
        savedCount++;
      }

      // Update book status to completed
      await db
        .update(books)
        .set({
          uploadStatus: 'completed',
          processingCompletedAt: new Date(),
          totalQuestionsExtracted: savedCount,
        })
        .where(eq(books.id, bookId));

      console.log(`✅ Successfully extracted ${savedCount} questions from ${book.title}`);
    } catch (error: any) {
      console.error(`❌ Error processing book ${bookId}:`, error);

      // Update book status to failed
      await db
        .update(books)
        .set({
          uploadStatus: 'failed',
          errorMessage: error.message,
        })
        .where(eq(books.id, bookId));

      throw error;
    }
  }

  /**
   * Simulate async processing with delay
   * In production, this would be handled by a job queue (Bull, BullMQ)
   */
  static processBookAsync(bookId: string): void {
    // Process in background (don't await)
    setTimeout(() => {
      this.processBook(bookId).catch((error) => {
        console.error('Background processing error:', error);
      });
    }, 1000); // Start processing after 1 second
  }
}
