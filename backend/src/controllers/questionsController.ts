import { Request, Response } from 'express';
import { db } from '../config/database';
import { questions } from '../models/schema';
import { eq, and } from 'drizzle-orm';
import { HTTP_STATUS } from '../config/constants';

/**
 * Get all questions (with optional filters)
 * @route GET /api/admin/questions
 */
export async function getAllQuestions(req: Request, res: Response) {
  try {
    const { paperId, subject, topic } = req.query;

    let query = db.select().from(questions);
    const conditions = [];

    if (paperId) {
      conditions.push(eq(questions.paperId, paperId as string));
    }
    if (subject) {
      conditions.push(eq(questions.subject, subject as any));
    }
    if (topic) {
      conditions.push(eq(questions.topic, topic as string));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const allQuestions = await query;

    res.json({
      success: true,
      data: allQuestions,
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to fetch questions',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Get single question by ID
 * @route GET /api/admin/questions/:id
 */
export async function getQuestionById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const [question] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, id))
      .limit(1);

    if (!question) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        error: 'Question not found',
      });
    }

    res.json({
      success: true,
      data: question,
    });
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to fetch question',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Create a new question
 * @route POST /api/admin/questions
 */
export async function createQuestion(req: Request, res: Response) {
  try {
    const {
      paperId,
      subject,
      topic,
      subtopic,
      questionText,
      questionImage,
      questionType,
      optionA,
      optionB,
      optionC,
      optionD,
      optionAImage,
      optionBImage,
      optionCImage,
      optionDImage,
      correctAnswer,
      explanation,
      explanationImage,
      marksPositive,
      marksNegative,
      difficulty,
      questionNumber,
    } = req.body;

    if (!subject || !topic || !questionText || !correctAnswer || !questionNumber) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        error: 'Missing required fields',
        required: ['subject', 'topic', 'questionText', 'correctAnswer', 'questionNumber'],
      });
    }

    const [newQuestion] = await db
      .insert(questions)
      .values({
        paperId,
        subject,
        topic,
        subtopic,
        questionText,
        questionImage,
        questionType: questionType || 'single_correct',
        optionA,
        optionB,
        optionC,
        optionD,
        optionAImage,
        optionBImage,
        optionCImage,
        optionDImage,
        correctAnswer,
        explanation,
        explanationImage,
        marksPositive: marksPositive || '4.00',
        marksNegative: marksNegative || '1.00',
        difficulty: difficulty || 'medium',
        questionNumber,
      })
      .returning();

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Question created successfully',
      data: newQuestion,
    });
  } catch (error) {
    console.error('Error creating question:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to create question',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Bulk create questions
 * @route POST /api/admin/questions/bulk
 */
export async function bulkCreateQuestions(req: Request, res: Response) {
  try {
    const { questions: questionsData } = req.body;

    if (!Array.isArray(questionsData) || questionsData.length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        error: 'Invalid questions data',
        message: 'Expected an array of questions',
      });
    }

    const createdQuestions = await db.insert(questions).values(questionsData).returning();

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: `${createdQuestions.length} questions created successfully`,
      data: createdQuestions,
    });
  } catch (error) {
    console.error('Error bulk creating questions:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to bulk create questions',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Update question
 * @route PUT /api/admin/questions/:id
 */
export async function updateQuestion(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const [updatedQuestion] = await db
      .update(questions)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(questions.id, id))
      .returning();

    if (!updatedQuestion) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        error: 'Question not found',
      });
    }

    res.json({
      success: true,
      message: 'Question updated successfully',
      data: updatedQuestion,
    });
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to update question',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Delete question
 * @route DELETE /api/admin/questions/:id
 */
export async function deleteQuestion(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const [deletedQuestion] = await db
      .delete(questions)
      .where(eq(questions.id, id))
      .returning();

    if (!deletedQuestion) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        error: 'Question not found',
      });
    }

    res.json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to delete question',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
