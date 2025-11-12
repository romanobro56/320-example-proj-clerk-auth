import Post from '@/components/Post'
import { useState, useEffect } from 'react';
import { Project } from '@/types/posts';

export default function PostStream() {
    //All of the Posts
    const [posts, setPosts] = useState<Array<Project>>([]);
    useEffect(() => {
        const fetchPosts = async () => {
            try {
                // Include proper headers for CORS
                const response = await fetch('http://localhost:3002/api/projectpost/');
                
                if (!response.ok) {
                    throw new Error(`Network response was not ok: ${response.status}`);
                }
                
                const data = await response.json();
                
                // Fetch user information for each post
                const postsWithUserInfo = await Promise.all(data.map(async (item: any) => {
                    let userName = "Unknown User";
                    let userEmail = "user@example.com";
                    
                    try {
                        // Fetch the user information using the authorId
                        if (item.authorId) {
                            const userResponse = await fetch(`http://localhost:3002/api/user/get/${item.authorId}`);
                            if (userResponse.ok) {
                                const userData = await userResponse.json();
                                if (userData) {
                                    userName = userData.username || "Unknown User";
                                    userEmail = userData.email || "user@example.com";
                                }
                            }
                        }
                    } catch (error) {
                        console.error(`Error fetching user data for post ${item.id}:`, error);
                    }
                    
                    return {
                        id: item.id,
                        title: item.name,
                        projectLink: item.projectLink,
                        description: item.projectDescription,
                        creator: { 
                            id: item.authorId,
                            name: userName,
                            email: userEmail
                        },
                        createdAt: item.createdAt,
                        discussion_responses: [],
                        bug_responses: []
                    };
                }));
                
                setPosts(postsWithUserInfo);
            } catch (error) {
                console.error('Error fetching posts:', error);
            }
        };
        fetchPosts();
    }, []);
    
    //Currently Displayed Posts
    const [currPosts, setDisplayed] = useState<Array<Project>>([])
    //Number of posts per page
    const postsPerPage = 4;
    useEffect(() => {
        if(posts.length > postsPerPage){
            setDisplayed(posts.slice(0,postsPerPage));
        }else{
            setDisplayed(posts.slice(0,posts.length))
        }
    }, [posts]);
    //total number of pages
    let totalPages = Math.ceil(posts.length/postsPerPage);


    //current number of pages
    const [currPages, setPages] = useState<Array<number>>([])

    // Sets starting pages
    useEffect(() => {
        if(totalPages > 5){
            setPages([1,2,3,4,5]);
        }else{
            let temp: number[] = new Array(totalPages)
            for(let i = 0; i < totalPages; i++){
                temp[i] = i+1;
            }
            setPages(temp);
        }
    }, [posts]);
    const [currPage, setPage] = useState<number>(1)

    return (
        <div className="max-w-5xl mx-auto mb-8">
            <div>
                {currPosts
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((post) => (
                    <Post key={post.id} {...post} />
                ))}
            </div>   
        <div key={currPage} className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex gap-4">
                { 
                currPages.map((page) => page === currPage ? (
                    <div key={page} className="w-1/6 h-16 mx-auto bg-blue-900 rounded-lg shadow-md flex items-center justify-center">
                    <p className="text-3xl font-semibold text-white text-center">
                        {page}
                    </p>
                    </div>) : page <= 3 ? (
                        <div key={page} className="w-1/6 h-16 mx-auto bg-white rounded-lg shadow-md flex items-center justify-center"
                        onClick={() => {setPage(page); 
                            if(totalPages > 5){
                                setPages([1,2,3,4,5]);
                            }else{
                                let temp: number[] = new Array(totalPages)
                                for(let i = 0; i < totalPages; i++){
                                    temp[i] = i+1;
                                }
                                setPages(temp);
                            }
                            if(page === totalPages){
                            setDisplayed(posts.slice(((page-1)*postsPerPage)))}else{
                                setDisplayed(posts.slice(((page-1)*postsPerPage),(page*postsPerPage)))
                            }}}>
                        <p className="text-3xl font-semibold text-black text-center">
                            {page}
                        </p>
                        </div>
                    ): page === (totalPages - 1) ?(
                        <div key={page} className="w-1/6 h-16 mx-auto bg-white rounded-lg shadow-md flex items-center justify-center"
                            onClick={() => {setPage(page); if(page === totalPages){
                                setDisplayed(posts.slice(((page-1)*postsPerPage)))}else{
                                    setDisplayed(posts.slice(((page-1)*postsPerPage),(page*postsPerPage)))
                                }
                                if(page >= 4){
                                    setPages([page-3,page-2,page-1,page,page+1])
                                }else{
                                    let temp: number[] = new Array(totalPages)
                                    for(let i = 0; i < totalPages; i++){
                                        temp[i] = i+1;
                                    }
                                    setPages(temp);
                                }
                                }}>
                            <p className="text-3xl font-semibold text-black text-center">
                                {page}
                            </p>
                        </div>
                    ):page === (totalPages) ?(
                        <div key={page} className="w-1/6 h-16 mx-auto bg-white rounded-lg shadow-md flex items-center justify-center"
                            onClick={() => {
                                setPage(page); if(page === totalPages){
                                setDisplayed(posts.slice(((page-1)*postsPerPage)))}else{
                                    setDisplayed(posts.slice(((page-1)*postsPerPage),(page*postsPerPage)))
                                }
                                if(page >= 5){
                                    setPages([page-4,page-3,page-2,page-1,page])
                                }else{
                                    let temp: number[] = new Array(totalPages)
                                    for(let i = 0; i < totalPages; i++){
                                        temp[i] = i+1;
                                    }
                                    setPages(temp);
                                }
                                }}>
                            <p className="text-3xl font-semibold text-black text-center">
                                {page}
                            </p>
                        </div>
                    ):(
                        <div key={page} className="w-1/6 h-16 mx-auto bg-white rounded-lg shadow-md flex items-center justify-center"
                            onClick={() => {
                            setPage(page);
                            setDisplayed(posts.slice(((page-1)*postsPerPage),(page*postsPerPage)));
                            setPages([page-2,page-1,page,page+1,page+2])
                            }}>
                            <p className="text-3xl font-semibold text-black text-center">
                                {page}
                            </p>
                        </div>
                    ))
                }
            </div>
            </div>
        </div>
    );
} 
