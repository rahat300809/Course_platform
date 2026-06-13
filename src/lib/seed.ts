import { collection, getDocs, addDoc, setDoc, doc, Timestamp } from 'firebase/firestore';
import { db } from './firebase';

export const seedDatabase = async () => {
  const coursesSnap = await getDocs(collection(db, 'courses'));
  if (coursesSnap.empty) {
    console.log('Seeding database...');
    
    // 1. Create Courses
    const course1 = await addDoc(collection(db, 'courses'), {
      title: 'AI Fundamentals & Deep Learning',
      slug: 'ai-fundamentals',
      description: 'Master the core concepts of AI, from neural networks to advanced deep learning architectures. This course covers everything from basic linear regression to complex convolutional neural networks.',
      thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop',
      instructor: 'Dr. Alan Turing',
      price: 4999,
      salePrice: 2999,
      category: 'Machine Learning',
      published: true,
      createdAt: Timestamp.now()
    });

    const course2 = await addDoc(collection(db, 'courses'), {
      title: 'Generative AI with LLMs',
      slug: 'gen-ai-llms',
      description: 'Learn how to build and fine-tune large language models like GPT-4 and Llama 3. Understand the transformer architecture and how to implement attention mechanisms.',
      thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=800&auto=format&fit=crop',
      instructor: 'Sam Altman',
      price: 5999,
      salePrice: 3999,
      category: 'Natural Language Processing',
      published: true,
      createdAt: Timestamp.now()
    });

    // 2. Create Chapters for Course 1
    const chap1 = await addDoc(collection(db, 'chapters'), {
      courseId: course1.id,
      title: 'Introduction to AI',
      order: 1
    });

    const chap2 = await addDoc(collection(db, 'chapters'), {
      courseId: course1.id,
      title: 'Neural Networks Basics',
      order: 2
    });

    // 3. Create Lessons for Chapter 1
    await addDoc(collection(db, 'lessons'), {
      courseId: course1.id,
      chapterId: chap1.id,
      title: 'What is Artificial Intelligence?',
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      isFree: true,
      order: 1,
      description: 'A brief overview of AI history and its current state.',
      published: true
    });

    await addDoc(collection(db, 'lessons'), {
      courseId: course1.id,
      chapterId: chap1.id,
      title: 'Types of Machine Learning',
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      isFree: false,
      order: 2,
      description: 'Supervised, Unsupervised, and Reinforcement Learning explained.',
      published: true
    });

    // 4. Create Site Settings
    await setDoc(doc(db, 'siteSettings', 'main'), {
      siteName: 'LEARN AI',
      logoUrl: '',
      heroTagline: 'Master Artificial Intelligence from Zero to Pro',
      primaryColor: '#00f2ff',
      announcementBanner: 'Welcome to the future of learning! New courses added weekly.'
    });

    console.log('Seeding complete!');
  }
};
