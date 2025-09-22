# MPHIL Research DR - NER Annotation Platform

A comprehensive web-based platform for Named Entity Recognition (NER) annotation and research data collection. This platform allows researchers to create projects, share them with participants, and collect structured annotation data along with questionnaire responses.

## Features

### For Researchers (Admin)
- **Project Management**: Create and manage NER projects with custom labels
- **Questionnaire Configuration**: Design structured questionnaires with 3 parts
- **Text Upload**: Upload text corpora for annotation
- **Project Sharing**: Generate public links for participant access
- **Data Export**: Export annotations and questionnaire responses as CSV
- **User Management**: Track participant progress and consent

### For Participants (Users)
- **Text Annotation**: Interactive text highlighting with custom labels
- **Structured Questionnaires**: Multi-part questionnaire system
- **Progress Tracking**: Visual progress indicators throughout the process
- **Consent Management**: Built-in consent form and management

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, TailwindCSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **UI Components**: Custom components with Lucide React icons
- **Text Annotation**: Custom React-based text highlighter

## Database Schema

The platform uses the following main tables:

- **users**: User accounts with consent management
- **projects**: Research projects with labels and questionnaire config
- **texts**: Text corpora for annotation
- **annotations**: User annotations with labels
- **responses**: Questionnaire responses linked to annotations

## Getting Started

### Prerequisites

- Node.js 18+ 
- Supabase account
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mphil-research-dr
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new Supabase project
   - Run the SQL schema from `supabase/schema.sql`
   - Get your project URL and anon key

4. **Configure environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Update `.env.local` with your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### For Researchers

1. **Sign up/Login** to access the admin dashboard
2. **Create a new project** with:
   - Project title and description
   - Custom annotation labels
   - Questionnaire configuration (3 parts)
   - Public/private settings
3. **Upload texts** for annotation
4. **Generate public link** to share with participants
5. **Monitor progress** and export data

### For Participants

1. **Access project** via shared link
2. **Provide consent** (first-time users only)
3. **Annotate texts** by highlighting and labeling
4. **Complete questionnaire** with 3 parts:
   - Part 1: Element identification and rating
   - Part 2: Ranking of important elements
   - Part 3: Reflection questions
5. **Submit responses** to complete the task

## Project Structure

```
mphil-research-dr/
├── app/                    # Next.js app directory
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Admin dashboard
│   ├── projects/          # Project management
│   ├── project/           # Public project access
│   ├── annotate/          # Text annotation interface
│   ├── questionnaire/     # Questionnaire system
│   └── consent/           # Consent management
├── components/            # Reusable components
│   └── TextAnnotator.tsx  # Text highlighting component
├── lib/                   # Utilities and configurations
│   └── supabase.ts        # Supabase client and types
├── supabase/              # Database schema
│   └── schema.sql         # SQL schema file
└── public/                # Static assets
```

## Key Components

### TextAnnotator
A custom React component for text annotation with:
- Text selection and highlighting
- Label assignment
- Overlap detection
- Visual feedback

### Questionnaire System
Three-part questionnaire system:
1. **Part 1**: Element identification and importance rating
2. **Part 2**: Ranking of top elements with reasoning
3. **Part 3**: Open-ended reflection questions

### Authentication
- Supabase Auth integration
- Google OAuth support
- Consent management
- User session handling

## API Endpoints

The platform uses Supabase's auto-generated REST API with Row Level Security (RLS) policies for data protection.

## Security Features

- Row Level Security (RLS) policies
- User authentication and authorization
- Data validation and sanitization
- Secure file uploads
- Consent management

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.

## Roadmap

- [ ] Advanced analytics dashboard
- [ ] Real-time collaboration features
- [ ] Mobile-responsive improvements
- [ ] Additional export formats
- [ ] Integration with external annotation tools
- [ ] Advanced user management features
