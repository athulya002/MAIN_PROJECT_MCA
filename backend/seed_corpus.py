import asyncio
import asyncpg

DB_URL = "postgresql://postgres:2002@localhost:5432/contentguard"

corpus_data = [
    {
        "title": "Machine Learning - Wikipedia",
        "category": "Computer Science",
        "source": "Wikipedia",
        "content": "Machine learning is a branch of artificial intelligence and computer science which focuses on the use of data and algorithms to imitate the way that humans learn, gradually improving its accuracy. Machine learning is an important component of the growing field of data science."
    },
    {
        "title": "Climate Change - Wikipedia",
        "category": "Environment",
        "source": "Wikipedia",
        "content": "Climate change refers to long-term shifts in temperatures and weather patterns. Since the 1800s, human activities have been the main driver of climate change, primarily due to burning fossil fuels like coal, oil and gas."
    },
    {
        "title": "Artificial Intelligence - Wikipedia",
        "category": "Computer Science",
        "source": "Wikipedia",
        "content": "Artificial intelligence is the simulation of human intelligence processes by computer systems. Applications of AI include expert systems, natural language processing, speech recognition and machine vision."
    },
    {
        "title": "Deep Learning Fundamentals",
        "category": "Computer Science",
        "source": "arXiv",
        "content": "Deep learning is part of a broader family of machine learning methods based on artificial neural networks with representation learning."
    },
    {
        "title": "Natural Language Processing",
        "category": "Computer Science",
        "source": "Wikipedia",
        "content": "Natural language processing is a subfield of linguistics, computer science and artificial intelligence concerned with interactions between computers and human language."
    },
    {
        "title": "Cybersecurity Fundamentals",
        "category": "Technology",
        "source": "Wikipedia",
        "content": "Cybersecurity is the practice of protecting systems, networks and programs from digital attacks."
    },
    {
        "title": "Blockchain Technology",
        "category": "Technology",
        "source": "Wikipedia",
        "content": "Blockchain is a distributed ledger with growing lists of records linked using cryptography."
    },
    {
        "title": "Data Science Overview",
        "category": "Computer Science",
        "source": "Wikipedia",
        "content": "Data science is an interdisciplinary field that uses scientific methods, algorithms and systems to extract knowledge from data."
    },
    {
        "title": "Internet of Things",
        "category": "Technology",
        "source": "Wikipedia",
        "content": "The Internet of Things refers to a network of physical objects embedded with sensors and software that connect and exchange data."
    },
    {
        "title": "Cloud Computing",
        "category": "Technology",
        "source": "Wikipedia",
        "content": "Cloud computing is the delivery of computing services including servers, storage and software over the internet."
    },
    {
        "title": "Big Data",
        "category": "Computer Science",
        "source": "Wikipedia",
        "content": "Big data refers to extremely large datasets that may be analyzed computationally to reveal patterns and trends."
    },
    {
        "title": "Computer Vision",
        "category": "Artificial Intelligence",
        "source": "Wikipedia",
        "content": "Computer vision is a field of artificial intelligence that enables computers to interpret and understand visual information."
    },
    {
        "title": "Reinforcement Learning",
        "category": "Artificial Intelligence",
        "source": "Wikipedia",
        "content": "Reinforcement learning is a machine learning method where an agent learns by interacting with an environment using rewards and penalties."
    },
    {
        "title": "Information Retrieval",
        "category": "Computer Science",
        "source": "Wikipedia",
        "content": "Information retrieval is the process of obtaining relevant information from large collections of documents."
    }
]


async def seed():
    conn = await asyncpg.connect(DB_URL)
    count = 0

    for doc in corpus_data:
        existing = await conn.fetchval(
            "SELECT id FROM corpus_documents WHERE title = $1",
            doc["title"]
        )

        if existing:
            print(f"⏭️ Skipping (already exists): {doc['title']}")
            continue

        await conn.execute(
            """
            INSERT INTO corpus_documents (title, content, source, category, word_count)
            VALUES ($1, $2, $3, $4, $5)
            """,
            doc["title"],
            doc["content"],
            doc["source"],
            doc["category"],
            len(doc["content"].split())
        )

        print(f"✅ Added: {doc['title']}")
        count += 1

    await conn.close()
    print(f"\n🎉 Done! {count} corpus documents added.")


asyncio.run(seed())