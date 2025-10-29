import { NextResponse } from 'next/server';
import axios from 'axios';

const API_BASE_URL = 'https://course.summitglobal.id/students';

export async function GET() {
  try {
    const response = await axios.get(API_BASE_URL);
    return NextResponse.json(response.data);
  } catch (error) {
    console.error('Error fetching students:', error);
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const response = await axios.post(API_BASE_URL, body, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return NextResponse.json(response.data, { status: 201 });
  } catch (error) {
    console.error('Error adding student:', error);
    return NextResponse.json({ error: 'Failed to add student' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const url = new URL(request.url);
    const id = url.pathname.split('/').pop();
    const body = await request.json();
    const response = await axios.put(`${API_BASE_URL}/${id}`, body, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return NextResponse.json(response.data);
  } catch (error) {
    console.error('Error updating student:', error);
    return NextResponse.json({ error: 'Failed to update student' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const url = new URL(request.url);
    const id = url.pathname.split('/').pop();
    const response = await axios.delete(`${API_BASE_URL}/${id}`);
    return NextResponse.json(response.data);
  } catch (error) {
    console.error('Error deleting student:', error);
    return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
  }
}