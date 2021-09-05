const ytdl = require('ytdl-core');
const YoutubeMusicApi = require('youtube-music-api');
const axios = require('axios');

const getRandomSongData = async (req, res) => {
  // TODO: Create a JWT and send it to client with all the info to verify the request while streaming the randomly generated song.

  // Song List: To be repaced by a random song name generator code.
  // const songs = [
  //   'real slim shady eminem',
  //   'Pray For Me weeknd',
  //   'everybody dies jcole',
  //   'In the End Linkin Park',
  //   'The Next Episode dre',
  //   'What Ive Done Linkin Park',
  //   'Lucid Dreams juiceWRLD',
  //   'Till I Collapse',
  //   'smack that ass akon',
  //   'my mistake witt lowry',
  // ];

  function getRandomID(maxID) {
    // get random index value
    const randomIndex = Math.floor(Math.random() * maxID);

    return randomIndex;
  }

  const randomId = getRandomID(2000000);
  console.log(randomId);

  const geniusAPIAuthToken =
    'sh16nyzvpeewiPXa6BliFqAbYNu-ornAqn7u1FGivdOlD_g30-KcvjozCsYwkwyp'; // TODO: Put this in env var.

  try {
    const randomSong = await axios({
      method: 'GET',
      url: `https://api.genius.com/songs/${randomId}`,
      headers: {
        Authorization: 'Bearer ' + geniusAPIAuthToken,
      },
    });

    const song = randomSong['data']['response']['song']['full_title'];
    console.log(song);

    // Using Youtube Music API to fetch song data from Youtube.
    const api = new YoutubeMusicApi();
    await api.initalize();

    // Searching the song and filtering the results to obtain only songs and fetching the first song.
    const result = await api.search(song, 'song');
    const currSong = result.content[0];

    res.json({
      song: currSong.name,
      artist: currSong.artist.name,
      thumbnail: currSong.thumbnails[1],
      streamAddress: 'http://localhost:8000/api/random/' + currSong.videoId,
    });
  } catch (error) {
    console.log('Error fetching song.');
    getRandomSongData(req, res);
  }
};

const streamRandomSong = (req, res) => {
  // TODO: Receive a JWT and get the data (videoID) from that token and verify it before sending stream.

  // Streaming the randomly generated song using the YTDL API by receiving the videoID in link.
  const link = `https://www.youtube.com/watch?v=${req.params.videoId}`;

  try {
    // Setting Headers
    res.set({
      Connection: 'keep-alive',
      'Accept-Ranges': 'bytes',
      'Content-Type': 'audio/mpeg',
    });

    // Getting ReadableStream using the video link from Youtube.
    const stream = ytdl(link, {
      filter: 'audioonly',
      quality: 'highest',
    });

    // Setting Content-Lenght header on response event of the ReadableStream object. This header is required to send partial data.
    stream.on('response', (response) => {
      res.setHeader('Content-length', response.headers['content-length']);
    });

    // Sending the stream.
    stream.pipe(res);
  } catch (error) {
    console.error(
      'This error is in streamRandonSong function. Error: ' + error
    );
  }
};

module.exports = {
  getRandomSongData: getRandomSongData,
  streamRandomSong: streamRandomSong,
};
