import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const { default: mongoose } = await import('mongoose');

await mongoose.connect('mongodb://localhost:27017/skillsphere');
console.log('Connected to MongoDB');

const urls = [
  'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4',
  'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_2MB.mp4',
  'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4',
  'https://test-videos.co.uk/vids/jellyfish/mp4/h264/720/Jellyfish_720_10s_1MB.mp4',
  'https://test-videos.co.uk/vids/jellyfish/mp4/h264/360/Jellyfish_360_10s_1MB.mp4',
  'https://test-videos.co.uk/vids/sintel/mp4/h264/720/Sintel_720_10s_1MB.mp4',
  'https://test-videos.co.uk/vids/sintel/mp4/h264/360/Sintel_360_10s_1MB.mp4',
  'https://filesamples.com/samples/video/mp4/sample_640x360.mp4',
  'https://filesamples.com/samples/video/mp4/sample_960x540.mp4',
  'https://filesamples.com/samples/video/mp4/sample_1280x720.mp4',
  'https://filesamples.com/samples/video/mp4/sample_1920x1080.mp4',
  'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
];

const db = mongoose.connection.db;
const courses = await db.collection('courses').find({}).toArray();

let total = 0;
for (const course of courses) {
  const lessons = course.lessons.map((l, i) => ({
    ...l,
    videoUrl: urls[i % urls.length]
  }));
  await db.collection('courses').updateOne(
    { _id: course._id },
    { $set: { lessons } }
  );
  console.log('✅ Updated:', course.title, '-', lessons.length, 'lessons');
  total += lessons.length;
}

console.log('\n🎉 Total lessons updated:', total);
await mongoose.disconnect();
import { course } from '../../../Downloads/fix_videos.mjs';
