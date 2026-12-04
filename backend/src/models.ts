user/author = {
	id: number;
	username: string;
	email: string;
	password: number;
	role: user | author
	}
	
	post = {
		id: string;
		title: string;
		slug: string;
		content: string;
		published: Boolean;
		createdAt: string:
		updatedAt: string;
		authorId: number
		}
		
		comments = {
			id: number;
			body: string;
			createdAt: string;
			postId: number;
			authorId: number;
			}