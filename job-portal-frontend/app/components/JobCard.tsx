import Link from 'next/link';

interface Job {
  id: number;
  title: string;
  company_name: string;
  location: string;
  description: string;
  job_type: string;
}

export default function JobCard({ job }: { job: Job }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-lg hover:border-blue-200 transition-all duration-300 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
              {job.title}
            </h3>
            <p className="text-blue-600 font-medium mt-1">{job.company_name}</p>
          </div>
          <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full border border-blue-100">
            {job.job_type ? job.job_type.replace('_', ' ') : 'Full Time'}
          </span>
        </div>
        
        <p className="text-gray-500 text-sm line-clamp-3 mb-4">
          {job.description}
        </p>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
        <div className="flex items-center text-sm text-gray-500">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          {job.location}
        </div>
        <Link href={`/jobs/${job.id}`} className="text-blue-600 font-semibold text-sm hover:text-blue-800">
          View Details →
        </Link>
      </div>
    </div>
  );
}