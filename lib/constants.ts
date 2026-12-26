
export type EventItem = {
    id: string;
    title: string;
    image: string;
    slug: string;
    location: string;
    date: string;
    time: string;
}

export const events: EventItem[] = [
    {
        id: "react-conf-2024",
        slug: "react-conf-2024",
        image: "/images/event1.png",
        title: "React Conf 2024",
        location: "San Francisco, CA",
        date: "March 15, 2024",
        time: "9:00 AM - 6:00 PM",
    },
    {
        id: "nextjs-summit",
        slug: "nextjs-summit",
        image: "/images/event2.png",
        title: "Next.js Summit",
        location: "Austin, TX",
        date: "April 22, 2024",
        time: "10:00 AM - 5:00 PM",
    },
    {
        id: "javascript-world",
        slug: "javascript-world",
        image: "/images/event3.png",
        title: "JavaScript World Conference",
        location: "New York, NY",
        date: "May 8, 2024",
        time: "8:30 AM - 7:00 PM",
    },
    {
        id: "ai-hackathon-2024",
        slug: "ai-hackathon-2024",
        image: "/images/event4.png",
        title: "AI Innovation Hackathon",
        location: "Seattle, WA",
        date: "June 14-16, 2024",
        time: "48 Hours",
    },
    {
        id: "web3-developer-meetup",
        slug: "web3-developer-meetup",
        image: "/images/event5.png",
        title: "Web3 Developer Meetup",
        location: "Miami, FL",
        date: "July 20, 2024",
        time: "6:00 PM - 9:00 PM",
    },
    {
        id: "fullstack-conference",
        slug: "fullstack-conference",
        image: "/images/event6.png",
        title: "Full Stack Conference",
        location: "Denver, CO",
        date: "August 12, 2024",
        time: "9:00 AM - 6:00 PM",
    },
    {
        id: "devops-unleashed",
        slug: "devops-unleashed",
        image: "/images/event1.png",
        title: "DevOps Unleashed",
        location: "Chicago, IL",
        date: "September 5, 2024",
        time: "8:00 AM - 5:30 PM",
    },
    {
        id: "mobile-dev-summit",
        slug: "mobile-dev-summit",
        image: "/images/event2.png",
        title: "Mobile Development Summit",
        location: "Los Angeles, CA",
        date: "October 18, 2024",
        time: "9:30 AM - 6:00 PM",
    },
    {
        id: "cybersecurity-conference",
        slug: "cybersecurity-conference",
        image: "/images/event3.png",
        title: "Cybersecurity Conference",
        location: "Boston, MA",
        date: "November 2, 2024",
        time: "8:00 AM - 7:00 PM",
    },
    {
        id: "data-science-hackathon",
        slug: "data-science-hackathon",
        image: "/images/event4.png",
        title: "Data Science Hackathon",
        location: "San Diego, CA",
        date: "December 7-9, 2024",
        time: "72 Hours",
    },
    {
        id: "cloud-native-meetup",
        slug: "cloud-native-meetup",
        image: "/images/event5.png",
        title: "Cloud Native Meetup",
        location: "Portland, OR",
        date: "January 15, 2025",
        time: "6:30 PM - 9:00 PM",
    },
    {
        id: "frontend-masters",
        slug: "frontend-masters",
        image: "/images/event6.png",
        title: "Frontend Masters Conference",
        location: "Nashville, TN",
        date: "February 28, 2025",
        time: "9:00 AM - 5:00 PM",
    },
];