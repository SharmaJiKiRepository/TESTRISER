import { Request, Response } from 'express';
import { db } from '../config/database';
import { mockTests, mockTestQuestions, questions } from '../models/schema';
import { eq, desc } from 'drizzle-orm';
import { HTTP_STATUS } from '../config/constants';

/**
 * Get all mock tests
 * @route GET /api/admin/mock-tests
 */
export async function getAllMockTests(req: Request, res: Response) {
  try {
    const allMockTests = await db
      .select()
      .from(mockTests)
      .orderBy(desc(mockTests.createdAt));

    res.json({
      success: true,
      data: allMockTests,
    });
  } catch (error) {
    console.error('Error fetching mock tests:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to fetch mock tests',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Get mock test by ID with questions
 * @route GET /api/admin/mock-tests/:id
 */
export async function getMockTestById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const [mockTest] = await db
      .select()
      .from(mockTests)
      .where(eq(mockTests.id, id))
      .limit(1);

    if (!mockTest) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        error: 'Mock test not found',
      });
    }

    // Get associated questions
    const testQuestions = await db
      .select({
        question: questions,
        order: mockTestQuestions.questionOrder,
      })
      .from(mockTestQuestions)
      .innerJoin(questions, eq(mockTestQuestions.questionId, questions.id))
      .where(eq(mockTestQuestions.mockTestId, id))
      .orderBy(mockTestQuestions.questionOrder);

    res.json({
      success: true,
      data: {
        ...mockTest,
        questions: testQuestions,
      },
    });
  } catch (error) {
    console.error('Error fetching mock test:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to fetch mock test',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Create a new mock test
 * @route POST /api/admin/mock-tests
 */
export async function createMockTest(req: Request, res: Response) {
  try {
    const {
      title,
      description,
      testType,
      subject,
      duration,
      totalMarks,
      totalQuestions,
      status,
    } = req.body;

    if (!title || !testType || !duration || !totalMarks || !totalQuestions) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        error: 'Missing required fields',
        required: ['title', 'testType', 'duration', 'totalMarks', 'totalQuestions'],
      });
    }

    const [newMockTest] = await db
      .insert(mockTests)
      .values({
        title,
        description,
        testType,
        subject,
        duration,
        totalMarks,
        totalQuestions,
        status: status || 'draft',
      })
      .returning();

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Mock test created successfully',
      data: newMockTest,
    });
  } catch (error) {
    console.error('Error creating mock test:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to create mock test',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Add questions to mock test
 * @route POST /api/admin/mock-tests/:id/questions
 */
export async function addQuestionsToMockTest(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { questionIds } = req.body;

    if (!Array.isArray(questionIds) || questionIds.length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        error: 'Invalid question IDs',
        message: 'Expected an array of question IDs',
      });
    }

    // Create mock test question associations
    const mockTestQuestionsData = questionIds.map((questionId, index) => ({
      mockTestId: id,
      questionId,
      questionOrder: index + 1,
    }));

    await db.insert(mockTestQuestions).values(mockTestQuestionsData);

    res.json({
      success: true,
      message: `${questionIds.length} questions added to mock test`,
    });
  } catch (error) {
    console.error('Error adding questions to mock test:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to add questions to mock test',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Update mock test
 * @route PUT /api/admin/mock-tests/:id
 */
export async function updateMockTest(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const [updatedMockTest] = await db
      .update(mockTests)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(mockTests.id, id))
      .returning();

    if (!updatedMockTest) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        error: 'Mock test not found',
      });
    }

    res.json({
      success: true,
      message: 'Mock test updated successfully',
      data: updatedMockTest,
    });
  } catch (error) {
    console.error('Error updating mock test:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to update mock test',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Delete mock test
 * @route DELETE /api/admin/mock-tests/:id
 */
export async function deleteMockTest(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const [deletedMockTest] = await db
      .delete(mockTests)
      .where(eq(mockTests.id, id))
      .returning();

    if (!deletedMockTest) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        error: 'Mock test not found',
      });
    }

    res.json({
      success: true,
      message: 'Mock test deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting mock test:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to delete mock test',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Publish mock test
 * @route POST /api/admin/mock-tests/:id/publish
 */
export async function publishMockTest(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const [publishedMockTest] = await db
      .update(mockTests)
      .set({
        status: 'published',
        publishedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(mockTests.id, id))
      .returning();

    if (!publishedMockTest) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        error: 'Mock test not found',
      });
    }

    res.json({
      success: true,
      message: 'Mock test published successfully',
      data: publishedMockTest,
    });
  } catch (error) {
    console.error('Error publishing mock test:', error);
    res.status(HTTP_STATUS.SERVER_ERROR).json({
      error: 'Failed to publish mock test',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
