import { Project } from "@/types/posts";
{/* Created with AI assistance */}
//make a button -> should link to {src}/projects/{post.id}
//Change from AI generated structure
export default function Post(post: Project) {

    return (
        <div className="max-w-5xl mx-auto p-2 pr-6 pl-6 bg-white rounded-lg shadow-md mb-8">
            <a href={`/project/${post.id}`}
                onClick={() => {
                // Set a flag in session storage to allow access to the project page
                sessionStorage.setItem('allowProjectAccess', 'true');
            }}>
            <div className="flex justify-between gap-2 pt-4">
                <h2 className="text-2xl font-bold text-black mb-4">
                    {post.title}
                </h2>
                <p className="text-1xl text-black mb-4">
                    By {post.creator.name}
                </p>
            </div>
            <div>
                <div className="grid grid-col-1">
                    <p className="text-black mb-5 w-3/4">
                        {post.description}
                    </p>
                </div>
            </div>
            <div className="flex gap-20">
                    {post.discussion_responses.length > 0 && (
                        <>
                            <p className="text-black mb-2 font-semibold text-center-bottom">
                                Discussions: {post.discussion_responses.length}
                            </p>
                        </>
                    )}
                {post.bug_responses.length > 0 && (
                    <>
                        <p className="text-black mb-2 font-semibold text-center-bottom">
                              Bug Tickets: {post.bug_responses.length}
                        </p>
                    </>
                )}
                <p className="flex ml-auto bg-white text-black text-center-bottom">
                    Created: {new Date(post.createdAt).toLocaleDateString()}
                    {post.updatedAt && ` (Updated: ${new Date(post.updatedAt).toLocaleDateString()})`}
                </p>
            </div>
            </a>
        </div>
    );
} 

 