"use client"

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full text-center">
        <div className="text-6xl mb-6">📵</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          You&apos;re Offline
        </h1>
        <p className="text-gray-600 mb-4">
          It looks like you&apos;ve lost your internet connection.
        </p>
        <p className="text-gray-500 mb-8 text-sm">
          Don&apos;t worry! Your exam progress is saved locally. Once you&apos;re back online, your answers will be synced automatically.
        </p>
        <div className="space-y-4">
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Try Again
          </button>
          <button
            onClick={() => window.history.back()}
            className="w-full bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            Go Back
          </button>
        </div>
        <div className="mt-8 text-xs text-gray-400">
          <p>Testriser - NEET Exam Portal</p>
        </div>
      </div>
    </div>
  );
}
